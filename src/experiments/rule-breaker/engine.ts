export const nouns = ["MOTE", "WALL", "BOX", "STAR"] as const;
export const properties = ["CONTROL", "BLOCK", "PUSH", "GOAL"] as const;
export type Noun = typeof nouns[number];
export type Property = typeof properties[number];
export type Token = Noun | "IS" | Property;
export type Position = readonly [x: number, y: number];
export type Direction = "up" | "down" | "left" | "right";

export type Piece =
  | { readonly id: string; readonly kind: "entity"; readonly noun: Noun; readonly at: Position }
  | { readonly id: string; readonly kind: "word"; readonly token: Token; readonly at: Position };

export type Level = {
  readonly id: string;
  readonly width: number;
  readonly height: number;
  readonly pieces: readonly Piece[];
};

export type Rule = {
  readonly id: string;
  readonly noun: Noun;
  readonly property: Property;
  readonly axis: "horizontal" | "vertical";
  readonly sources: readonly [string, string, string];
};

export type World = {
  readonly pieces: readonly Piece[];
  readonly rules: readonly Rule[];
  readonly attributes: Readonly<Record<Noun, ReadonlySet<Property>>>;
  readonly won: boolean;
};

export type MoveFailure = "edge" | "blocked" | "no-control" | "multiple-control" | "won";

const vectors: Record<Direction, Position> = {
  up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0]
};
const axes = [
  { axis: "horizontal", offset: vectors.right },
  { axis: "vertical", offset: vectors.down }
] as const;
const nounIds: ReadonlySet<string> = new Set(nouns);
const propertyIds: ReadonlySet<string> = new Set(properties);

export function cellKey([x, y]: Position): string {
  return `${x},${y}`;
}

function add([x, y]: Position, [dx, dy]: Position): Position {
  return [x + dx, y + dy];
}

export function parseRules(pieces: readonly Piece[]): Rule[] {
  const words = pieces.filter(piece => piece.kind === "word");
  const grid = new Map(words.map(word => [cellKey(word.at), word]));
  const rules: Rule[] = [];

  for (const subject of words) {
    if (!nounIds.has(subject.token)) continue;
    for (const { axis, offset } of axes) {
      const middle = add(subject.at, offset);
      const operator = grid.get(cellKey(middle));
      const predicate = grid.get(cellKey(add(middle, offset)));
      if (operator?.token !== "IS" || !predicate || !propertyIds.has(predicate.token)) continue;
      const sources = [subject.id, operator.id, predicate.id] as const;
      rules.push({
        id: `${axis}:${sources.join(":")}`,
        noun: subject.token as Noun,
        property: predicate.token as Property,
        axis,
        sources
      });
    }
  }

  return rules;
}

export function resolveWorld(pieces: readonly Piece[]): World {
  const rules = parseRules(pieces);
  const attributes: Record<Noun, Set<Property>> = {
    MOTE: new Set(), WALL: new Set(), BOX: new Set(), STAR: new Set()
  };
  for (const rule of rules) attributes[rule.noun].add(rule.property);
  const objects = pieces.filter(piece => piece.kind === "entity");
  const won = objects.some(piece =>
    attributes[piece.noun].has("CONTROL") && objects.some(other =>
      other.id !== piece.id && attributes[other.noun].has("GOAL") && cellKey(other.at) === cellKey(piece.at)
    )
  );
  return { pieces, rules, attributes, won };
}

export function move(
  level: Pick<Level, "width" | "height">,
  world: World,
  direction: Direction
): { ok: true; world: World } | { ok: false; reason: MoveFailure } {
  if (world.won) return { ok: false, reason: "won" };
  const controlled = world.pieces.filter(piece => piece.kind === "entity" && world.attributes[piece.noun].has("CONTROL"));
  if (controlled.length !== 1) {
    return { ok: false, reason: controlled.length === 0 ? "no-control" : "multiple-control" };
  }

  const offset = vectors[direction];
  const moving = new Set([controlled[0].id]);
  const grid = new Map<string, Piece[]>();
  for (const piece of world.pieces) {
    const key = cellKey(piece.at);
    const cell = grid.get(key);
    if (cell) cell.push(piece);
    else grid.set(key, [piece]);
  }

  for (let at = add(controlled[0].at, offset); ; at = add(at, offset)) {
    const [x, y] = at;
    if (x < 0 || x >= level.width || y < 0 || y >= level.height) return { ok: false, reason: "edge" };

    let pushed = false;
    for (const piece of grid.get(cellKey(at)) ?? []) {
      if (piece.kind === "word" || world.attributes[piece.noun].has("PUSH")) {
        moving.add(piece.id);
        pushed = true;
      } else if (world.attributes[piece.noun].has("BLOCK")) {
        return { ok: false, reason: "blocked" };
      }
    }
    if (!pushed) break;
  }

  const pieces = world.pieces.map(piece => moving.has(piece.id) ? { ...piece, at: add(piece.at, offset) } : piece);
  return { ok: true, world: resolveWorld(pieces) };
}

export type Action = { type: "move"; direction: Direction } | { type: "undo" | "redo" | "restart" };
export type Notice = MoveFailure | "undo" | "redo" | "restart";
export type Session = {
  readonly world: World;
  readonly past: readonly World[];
  readonly future: readonly World[];
  readonly notice: Notice | null;
  readonly formed: readonly Rule[];
  readonly broken: readonly Rule[];
};

export function start(level: Level): Session {
  return { world: resolveWorld(level.pieces), past: [], future: [], notice: null, formed: [], broken: [] };
}

function changes(before: World, after: World) {
  const previous = new Set(before.rules.map(rule => rule.id));
  const current = new Set(after.rules.map(rule => rule.id));
  return {
    formed: after.rules.filter(rule => !previous.has(rule.id)),
    broken: before.rules.filter(rule => !current.has(rule.id))
  };
}

export function act(level: Level, session: Session, action: Action): Session {
  switch (action.type) {
    case "move": {
      const result = move(level, session.world, action.direction);
      if (!result.ok) return { ...session, notice: result.reason, formed: [], broken: [] };
      return {
        world: result.world, past: [...session.past, session.world], future: [],
        notice: null, ...changes(session.world, result.world)
      };
    }
    case "undo": {
      const previous = session.past[session.past.length - 1];
      if (!previous) return session;
      const world = resolveWorld(previous.pieces);
      return {
        world, past: session.past.slice(0, -1), future: [session.world, ...session.future],
        notice: "undo", ...changes(session.world, world)
      };
    }
    case "redo": {
      const next = session.future[0];
      if (!next) return session;
      const world = resolveWorld(next.pieces);
      return {
        world, past: [...session.past, session.world], future: session.future.slice(1),
        notice: "redo", ...changes(session.world, world)
      };
    }
    case "restart": {
      const initial = start(level);
      return { ...initial, notice: "restart", ...changes(session.world, initial.world) };
    }
  }
}
