type Group = { id: string; entities: readonly { id: string }[] };
export type Mark = "yes" | "no";
export type Tool = Mark | "clear";
export type Cell = { key: string; row: string; column: string; matrix: string };
export type Matrix = { id: string; row: string; column: string; cells: Cell[][] };

export function makeBoard(categories: readonly Group[], base: string) {
  const size = categories[0]?.entities.length;
  if (!size || !categories.some(group => group.id === base) || categories.length < 2
    || categories.some(group => group.entities.length !== size)
    || new Set(categories.map(group => group.id)).size !== categories.length) {
    throw new Error("Invalid Logic Grid category layout");
  }
  const ranks = new Map<string, number>();
  categories.forEach((group, index) => group.entities.forEach(({ id }) => {
    if (!/^[a-z0-9-]+$/.test(id) || ranks.has(id)) throw new Error(`Invalid Logic Grid entity: ${id}`);
    ranks.set(id, index);
  }));
  const key = (a: string, b: string) => {
    const first = ranks.get(a);
    const second = ranks.get(b);
    if (first === undefined || second === undefined || first === second) {
      throw new Error(`Invalid Logic Grid relationship: ${a}, ${b}`);
    }
    return first < second ? `${a}:${b}` : `${b}:${a}`;
  };
  const matrices: Matrix[] = categories.flatMap((rows, i) => categories.slice(i + 1).map(columns => {
    const id = `${rows.id}:${columns.id}`;
    return {
      id, row: rows.id, column: columns.id,
      cells: rows.entities.map(row => columns.entities.map(column => ({
        key: key(row.id, column.id), row: row.id, column: column.id, matrix: id
      })))
    };
  }));
  const lines = matrices.flatMap(matrix => [
    ...matrix.cells.map(cells => ({ axis: "row" as const, cells })),
    ...matrix.cells[0].map((_, col) => ({ axis: "column" as const, cells: matrix.cells.map(row => row[col]) }))
  ]);
  const links: [string, string, string][] = [];
  categories.forEach((group, i) => categories.slice(i + 1).forEach((other, offset) => {
    for (const last of categories.slice(i + offset + 2)) {
      for (const a of group.entities) for (const b of other.entities) for (const c of last.entities) {
        links.push([key(a.id, b.id), key(a.id, c.id), key(b.id, c.id)]);
      }
    }
  }));
  return {
    categories, base, size, matrices, lines, links, key,
    cells: new Map(matrices.flatMap(matrix => matrix.cells.flat().map(cell => [cell.key, cell])))
  };
}

export type Board = ReturnType<typeof makeBoard>;
type Source =
  | { rule: "manual" }
  | { rule: "row" | "column"; via: readonly [string] }
  | { rule: "link"; via: readonly [string, string] };
export type Entry = { mark: Mark; source: Source };
export type Grid = ReadonlyMap<string, Entry>;
type Marks = ReadonlyMap<string, Mark>;
export type Conflict =
  | { kind: "exclusive"; first: string; second: string }
  | { kind: "opposite"; cell: string; via: readonly string[] }
  | { kind: "empty"; cell: Cell; axis: "row" | "column" };

function derive(board: Board, manual: Marks): { grid: Grid; conflict?: never } | { grid?: never; conflict: Conflict } {
  const grid = new Map<string, Entry>();
  for (const [cell, mark] of manual) grid.set(cell, { mark, source: { rule: "manual" } });

  let changed = true;
  while (changed) {
    changed = false;
    for (const { axis, cells } of board.lines) {
      const confirmed = cells.filter(({ key }) => grid.get(key)?.mark === "yes");
      if (confirmed.length > 1) {
        return { conflict: { kind: "exclusive", first: confirmed[0].key, second: confirmed[1].key } };
      }
      const [source] = confirmed;
      if (!source) continue;
      for (const { key } of cells) {
        if (grid.has(key)) continue;
        changed = true;
        grid.set(key, { mark: "no", source: { rule: axis, via: [source.key] } });
      }
    }
    for (const [a, b, c] of board.links) {
      for (const [first, second, target] of [[a, b, c], [a, c, b], [b, c, a]]) {
        if (grid.get(first)?.mark !== "yes" || grid.get(second)?.mark !== "yes") continue;
        const existing = grid.get(target);
        if (existing?.mark === "no") return { conflict: { kind: "opposite", cell: target, via: [first, second] } };
        if (!existing) {
          changed = true;
          grid.set(target, { mark: "yes", source: { rule: "link", via: [first, second] } });
        }
      }
    }
  }
  for (const { axis, cells } of board.lines) {
    if (cells.every(({ key }) => grid.get(key)?.mark === "no")) {
      return { conflict: { kind: "empty", cell: cells[0], axis } };
    }
  }
  return { grid };
}

type Snapshot = { manual: Marks; grid: Grid };
export type Workbench = { current: Snapshot; previous: readonly Snapshot[]; next: readonly Snapshot[] };

export function newWorkbench(): Workbench {
  return { current: { manual: new Map(), grid: new Map() }, previous: [], next: [] };
}

export function edit(board: Board, state: Workbench, key: string, tool: Tool) {
  if (!board.cells.has(key)) throw new Error(`Unknown Logic Grid cell: ${key}`);
  const existing = state.current.grid.get(key);
  if (existing && existing.source.rule !== "manual") return { kind: "inspect", state } as const;
  if (!existing && tool === "clear") return { kind: "unchanged", state } as const;
  const manual = new Map(state.current.manual);
  if (tool === "clear" || existing?.mark === tool) manual.delete(key);
  else manual.set(key, tool);
  const next = derive(board, manual);
  if (next.conflict) return { kind: "conflict", state, conflict: next.conflict } as const;
  return {
    kind: "edited", state: { current: { manual, grid: next.grid }, previous: [...state.previous, state.current], next: [] }
  } as const;
}

export function undo(state: Workbench): Workbench {
  const current = state.previous.at(-1);
  return current ? { current, previous: state.previous.slice(0, -1), next: [state.current, ...state.next] } : state;
}

export function redo(state: Workbench): Workbench {
  const [current, ...next] = state.next;
  return current ? { current, previous: [...state.previous, state.current], next } : state;
}

export function measure(board: Board, grid: Grid) {
  let confirmed = 0;
  const pending = board.matrices.filter(matrix => {
    if (matrix.row !== board.base && matrix.column !== board.base) return false;
    const matches = matrix.cells.flat().filter(cell => grid.get(cell.key)?.mark === "yes").length;
    confirmed += matches;
    return matches < board.size;
  });
  return { confirmed, total: board.size * (board.categories.length - 1), pending };
}

export function manualSources(grid: Grid, key: string): string[] {
  const sources = new Set<string>();
  const seen = new Set<string>();
  function visit(cell: string) {
    if (seen.has(cell)) return;
    seen.add(cell);
    const entry = grid.get(cell);
    if (!entry) return;
    if (entry.source.rule === "manual") sources.add(cell);
    else entry.source.via.forEach(visit);
  }
  visit(key);
  return [...sources];
}
