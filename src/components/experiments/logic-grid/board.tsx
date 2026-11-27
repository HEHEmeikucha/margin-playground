import { useState, type KeyboardEvent } from "react";
import type { Category, Copy } from "@/experiments/logic-grid/case-001";
import { manualSources, type Board, type Cell, type Conflict, type Grid, type Matrix, type Tool } from "@/experiments/logic-grid/engine";
import styles from "./logic-grid.module.css";

export type Translate = (copy: Copy) => string;
export const markGlyph = { yes: "✓", no: "×", unknown: "·" };
export const toolLabel = {
  no: ["排除", "Rule out"], yes: ["确定", "Confirm"], clear: ["清除", "Clear"]
} satisfies Record<Tool, Copy>;

export function getLabels(board: Board, categories: readonly Category[], t: Translate) {
  const groups = new Map(categories.map(category => [category.id, t(category.label)]));
  const entities = new Map(categories.flatMap(category => category.entities.map(entity => [entity.id, t(entity.label)] as const)));
  const group = (id: string) => groups.get(id) ?? id;
  const entity = (id: string) => entities.get(id) ?? id;
  const matrix = ({ row, column }: Matrix) => `${group(row)} × ${group(column)}`;
  const relation = (key: string) => {
    const cell = board.cells.get(key);
    return cell ? `${entity(cell.row)} — ${entity(cell.column)}` : key;
  };
  return { group, entity, matrix, relation };
}

type Labels = ReturnType<typeof getLabels>;
const tabId = (id: string, matrix: string) => `${id}-tab-${matrix}`;

export function MatrixView({ id, board, active, grid, labels, t, onSelect, onCell, highlight, inspected, locked = false }: {
  id: string; board: Board; active: Matrix; grid: Grid; labels: Labels; t: Translate;
  onSelect: (matrix: Matrix) => void; onCell: (cell: Cell) => void;
  highlight?: Cell; inspected?: string; locked?: boolean;
}) {
  function navigate(event: KeyboardEvent, matrix: Matrix) {
    const i = board.matrices.indexOf(matrix);
    const last = board.matrices.length - 1;
    const destination = event.key === "ArrowRight" ? (i + 1) % (last + 1)
      : event.key === "ArrowLeft" ? (i + last) % (last + 1)
      : event.key === "Home" ? 0 : event.key === "End" ? last : -1;
    if (destination < 0) return;
    event.preventDefault();
    const next = board.matrices[destination];
    onSelect(next);
    document.getElementById(tabId(id, next.id))?.focus();
  }

  return <>
    <div className={styles.tabs} role="tablist" aria-label={t(["关系矩阵", "Relationship matrices"])}>
      {board.matrices.map((matrix, i) => (
        <button type="button" key={matrix.id} role="tab" id={tabId(id, matrix.id)}
          aria-selected={matrix === active} aria-controls={`${id}-panel-${matrix.id}`}
          tabIndex={matrix === active ? 0 : -1} onClick={() => onSelect(matrix)}
          onKeyDown={event => navigate(event, matrix)}>
          <span aria-hidden="true">0{i + 1}</span>{labels.matrix(matrix)}
        </button>
      ))}
    </div>
    {board.matrices.map(matrix => (
      <div key={matrix.id} role="tabpanel" hidden={matrix !== active}
        id={`${id}-panel-${matrix.id}`} aria-labelledby={tabId(id, matrix.id)}>
        {matrix === active && <MatrixTable id={id} matrix={matrix} grid={grid} labels={labels}
          t={t} onCell={onCell} highlight={highlight} inspected={inspected} locked={locked} />}
      </div>
    ))}
  </>;
}

function MatrixTable({ id, matrix, grid, labels, t, onCell, highlight, inspected, locked }: {
  id: string; matrix: Matrix; grid: Grid; labels: Labels; t: Translate;
  onCell: (cell: Cell) => void; highlight?: Cell; inspected?: string; locked: boolean;
}) {
  const [focusCell, setFocusCell] = useState(matrix.cells[0][0].key);
  const buttonId = (key: string) => `${id}-cell-${key}`;
  const highlighted = highlight?.matrix === matrix.id ? highlight : undefined;

  function navigate(event: KeyboardEvent, row: number, column: number) {
    const last = matrix.cells.length - 1;
    const target = event.key === "ArrowRight" ? [row, Math.min(last, column + 1)]
      : event.key === "ArrowLeft" ? [row, Math.max(0, column - 1)]
      : event.key === "ArrowDown" ? [Math.min(last, row + 1), column]
      : event.key === "ArrowUp" ? [Math.max(0, row - 1), column]
      : event.key === "Home" ? [row, 0] : event.key === "End" ? [row, last] : null;
    if (!target) return;
    event.preventDefault();
    document.getElementById(buttonId(matrix.cells[target[0]][target[1]].key))?.focus();
  }

  return (
    <div className={styles.tableFrame}>
      <table className={styles.table} role="grid" aria-label={labels.matrix(matrix)} aria-readonly={locked || undefined}>
        <thead><tr>
          <th scope="col"><span className={styles.corner} aria-hidden="true">↘</span><span className={styles.srOnly}>{labels.group(matrix.row)}</span></th>
          {matrix.cells[0].map(({ column }) => <th scope="col" key={column}
            data-highlight={highlighted?.column === column || undefined}>{labels.entity(column)}</th>)}
        </tr></thead>
        <tbody>
          {matrix.cells.map((row, rowIndex) => <tr key={row[0].row}>
            <th scope="row" data-highlight={highlighted?.row === row[0].row || undefined}>{labels.entity(row[0].row)}</th>
            {row.map((cell, columnIndex) => {
              const entry = grid.get(cell.key);
              const state = entry?.mark ?? "unknown";
              const automatic = Boolean(entry && entry.source.rule !== "manual");
              const status = state === "unknown" ? t(["未知", "Unknown"]) : t(toolLabel[state]);
              const origin = entry ? `, ${automatic ? t(["自动推导，查看来源", "Automatic, inspect source"]) : t(["手动", "Manual"])}` : "";
              return <td key={cell.key}>
                <button type="button" id={buttonId(cell.key)} tabIndex={focusCell === cell.key ? 0 : -1}
                  className={styles.cell} data-mark={state} data-auto={automatic || undefined}
                  data-highlight={highlighted?.key === cell.key || undefined} data-inspected={inspected === cell.key || undefined}
                  aria-label={`${labels.entity(cell.row)}, ${labels.entity(cell.column)}, ${status}${origin}`}
                  aria-disabled={locked && !automatic || undefined}
                  onFocus={() => setFocusCell(cell.key)} onKeyDown={event => navigate(event, rowIndex, columnIndex)}
                  onClick={() => onCell(cell)}>
                  <span aria-hidden="true">{markGlyph[state]}</span>
                </button>
              </td>;
            })}
          </tr>)}
        </tbody>
      </table>
    </div>
  );
}

export function ToolPicker({ tool, t, onSelect, disabled = false }: {
  tool: Tool; t: Translate; onSelect: (tool: Tool) => void; disabled?: boolean;
}) {
  return <div className={styles.tools} role="group" aria-label={t(["标记工具", "Marking tools"])}>
    {(["no", "yes", "clear"] as const).map(value => <button type="button" key={value}
      aria-pressed={tool === value} disabled={disabled} className={styles.tool} onClick={() => onSelect(value)}>
      <span aria-hidden="true">{value === "clear" ? "↺" : markGlyph[value]}</span>{t(toolLabel[value])}
    </button>)}
  </div>;
}

export function Legend({ t }: { t: Translate }) {
  return <ul className={styles.legend} aria-label={t(["标记图例", "Grid key"])}>
    <li><span aria-hidden="true">·</span>{t(["未知", "Unknown"])}</li>
    <li><span aria-hidden="true">×</span>{t(["排除", "Ruled out"])}</li>
    <li><span aria-hidden="true">✓</span>{t(["确定", "Confirmed"])}</li>
    <li><span className={styles.legendAuto} aria-hidden="true">×</span>{t(["虚线：自动", "Dashed: automatic"])}</li>
  </ul>;
}

export function SourceNote({ board, grid, cell, labels, t }: {
  board: Board; grid: Grid; cell?: string; labels: Labels; t: Translate;
}) {
  const source = cell ? grid.get(cell)?.source : undefined;
  if (!cell || !source || source.rule === "manual") return <div className={styles.source} role="status" />;
  const title = source.rule === "link" ? t(["自动关联", "Auto connection"]) : t(["自动排除", "Auto exclusion"]);
  const rule = source.rule === "link"
    ? t(["两组确定关系共享同一个对象，因此另两个对象也相互对应。", "Two confirmed matches share one entry, so the other two entries match as well."])
    : source.rule === "row"
      ? t(["同一行只能确定一组关系，已确认的匹配排除了这一格。", "Only one match can be confirmed in this row. The confirmed match rules out this cell."])
      : t(["同一列只能确定一组关系，已确认的匹配排除了这一格。", "Only one match can be confirmed in this column. The confirmed match rules out this cell."]);
  return <div className={styles.source} role="status">
    <strong><span className={styles.sourceTag}>AUTO</span>{title} · {labels.relation(cell)}</strong>
    <p>{rule}</p>
    <p>{t(["确定依据：", "Confirmed by: "])}{source.via.map(labels.relation).join(" + ")}</p>
    <p className={styles.sourceOrigin}>{t(["手动来源：", "Manual sources: "])}{manualSources(grid, cell).map(key => {
      const matrix = board.matrices.find(({ id }) => id === board.cells.get(key)?.matrix);
      return `${matrix ? `${labels.matrix(matrix)} / ` : ""}${labels.relation(key)}`;
    }).join(" · ")}</p>
  </div>;
}

export function conflictText(conflict: Conflict, labels: Labels, t: Translate) {
  if (conflict.kind === "exclusive") {
    return t([`标记冲突：${labels.relation(conflict.first)} 与 ${labels.relation(conflict.second)} 不能同时确定。`,
      `Conflicting marks: ${labels.relation(conflict.first)} and ${labels.relation(conflict.second)} cannot both be confirmed.`]);
  }
  if (conflict.kind === "opposite") {
    const via = conflict.via.map(labels.relation).join(" + ");
    return t([`标记冲突：${via} 会确定 ${labels.relation(conflict.cell)}，但此格已排除。`,
      `Conflicting marks: ${via} would confirm ${labels.relation(conflict.cell)}, which is already ruled out.`]);
  }
  const entity = labels.entity(conflict.axis === "row" ? conflict.cell.row : conflict.cell.column);
  return t([`标记冲突：不能排除「${entity}」的所有候选。`, `Conflicting marks: ${entity} must have at least one possible match.`]);
}
