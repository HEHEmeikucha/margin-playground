import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { case001 } from "@/experiments/logic-grid/case-001";
import { checkAnswer } from "@/experiments/logic-grid/answer";
import { edit, makeBoard, measure, newWorkbench, redo, undo, type Cell, type Matrix, type Tool, type Workbench } from "@/experiments/logic-grid/engine";
import studio from "../../studio/studio.module.css";
import { conflictText, getLabels, Legend, MatrixView, SourceNote, ToolPicker, type Translate } from "./board";
import styles from "./logic-grid.module.css";

const board = makeBoard(case001.categories, case001.base);
type Panel = { kind: "clues" | "summary" } | { kind: "source"; cell: string };

function CasePanel({ title, t, onDismiss, children }: {
  title: string; t: Translate; onDismiss: () => void; children: ReactNode;
}) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const panel = dialog.current;
    if (!panel) return;
    panel.showModal();
    return () => panel.close();
  }, []);

  return <dialog ref={dialog} className={styles.casePanel} aria-labelledby={id} onCancel={event => {
    event.preventDefault();
    onDismiss();
  }}>
    <header className={styles.panelHeader}>
      <h2 id={id} className={styles.panelTitle}>{title}</h2>
      <button type="button" className={styles.softButton} onClick={onDismiss}>
        <span aria-hidden="true">×</span> {t(["关闭", "Close"])}
      </button>
    </header>
    <div className={styles.panelBody}>{children}</div>
  </dialog>;
}

export function CaseMeta({ t, showCaseNumber = true }: { t: Translate; showCaseNumber?: boolean }) {
  return <div className={styles.caseMeta}>
    {showCaseNumber && <span>CASE {case001.number}</span>}<span>{t(case001.difficulty)}</span>
    <span>{board.size} × {board.size}</span><span>{case001.clues.length} {t(["条线索", "clues"])}</span>
  </div>;
}

export function Workspace({ active, t, onComplete, onRestart, onExit }: {
  active: boolean; t: Translate; onComplete: () => void; onRestart: () => void; onExit: () => void;
}) {
  const [state, setState] = useState(newWorkbench);
  const [tool, setTool] = useState<Tool>("no");
  const [matrix, setMatrix] = useState(board.matrices[0]);
  const [used, setUsed] = useState<ReadonlySet<string>>(new Set());
  const [panel, setPanel] = useState<Panel>();
  const [status, setStatus] = useState<{ text: string; error: boolean; focus?: boolean }>();
  const [rows, setRows] = useState<readonly string[][]>();
  const [confirmReset, setConfirmReset] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const resetBox = useRef<HTMLDivElement>(null);
  const resetAction = useRef<HTMLButtonElement>(null);
  const checkAction = useRef<HTMLButtonElement>(null);
  const restoreSummaryFocus = useRef(false);
  const statusBox = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (panel || !restoreSummaryFocus.current) return;
    restoreSummaryFocus.current = false;
    if (active) checkAction.current?.focus({ preventScroll: true });
  }, [active, panel]);
  useEffect(() => { if (active) heading.current?.focus(); }, [active]);
  useEffect(() => { if (confirmReset) resetBox.current?.focus(); }, [confirmReset]);
  useEffect(() => { if (active && status?.focus) statusBox.current?.focus(); }, [active, status]);

  const labels = getLabels(board, case001.categories, t);
  const grid = state.current.grid;
  const { confirmed, total } = measure(board, grid);

  function update(next: Workbench) {
    setState(next);
    setStatus(undefined);
  }

  function mark(cell: Cell) {
    const entry = grid.get(cell.key);
    if (entry && entry.source.rule !== "manual") {
      setPanel({ kind: "source", cell: cell.key });
      return;
    }
    if (rows) return;
    const result = edit(board, state, cell.key, tool);
    if (result.kind === "conflict") {
      setStatus({ text: conflictText(result.conflict, labels, t), error: true });
    } else if (result.kind === "edited") update(result.state);
  }

  function finish() {
    if (rows) {
      setPanel({ kind: "summary" });
      return;
    }
    const answer = checkAnswer(board, grid, case001.clues);
    if (answer.kind === "correct") {
      setRows(answer.rows);
      setStatus(undefined);
      setPanel({ kind: "summary" });
      onComplete();
      return;
    }
    const missing = answer.kind === "incomplete" && answer.total - answer.confirmed;
    const pending = answer.kind === "incomplete" && answer.pending.map(labels.matrix).join(" · ");
    setStatus({
      error: answer.kind === "incorrect",
      focus: true,
      text: answer.kind === "incomplete"
        ? t([`还有 ${missing} 组关系未确定：${pending}。`, `Still to confirm: ${missing} matches (${pending}).`])
        : t(["当前匹配与至少一条线索不符。请回到矩阵复查。", "These matches don’t fit at least one clue. Review your grid and try again."])
    });
  }

  function restart() {
    setState(newWorkbench());
    setTool("no");
    setMatrix(board.matrices[0]);
    setUsed(new Set());
    setPanel(undefined);
    setStatus(undefined);
    setRows(undefined);
    setConfirmReset(false);
    heading.current?.focus();
    onRestart();
  }

  const resetControl = <button ref={resetAction} type="button" className={styles.textButton}
    onClick={() => setConfirmReset(true)} aria-expanded={confirmReset}>{t(["重开本局", "Restart case"])}</button>;
  const resetPrompt = confirmReset && <div className={styles.reset} ref={resetBox} tabIndex={-1}>
    <p>{t(["重开会清除本案的标记、线索记录和撤销历史。", "Restarting clears the marks, clue notes and undo history for this case."])}</p>
    <div className={styles.actions}>
      <button type="button" className={studio.button} onClick={restart}>{t(["确认重开", "Confirm restart"])}</button>
      <button type="button" className={styles.softButton} onClick={() => {
        setConfirmReset(false);
        resetAction.current?.focus();
      }}>{t(["取消", "Cancel"])}</button>
    </div>
  </div>;

  const dismissPanel = () => {
    if (panel?.kind === "summary") restoreSummaryFocus.current = true;
    setPanel(undefined);
  };
  const clues = (
    <ol className={styles.clueList}>
      {case001.clues.map(clue => <li key={clue.id} data-used={used.has(clue.id) || undefined}>
        <span className={styles.clueNumber}>{clue.id}</span>
        <div className={styles.clueText}>
          <p>{t(clue.text)}</p>
          <label className={styles.used}>
            <input type="checkbox" checked={used.has(clue.id)} disabled={Boolean(rows)}
              aria-label={t([`线索 ${clue.id} 已用`, `Clue ${clue.id} used`])}
              onChange={event => {
                const next = new Set(used);
                if (event.target.checked) next.add(clue.id);
                else next.delete(clue.id);
                setUsed(next);
              }} />
            {used.has(clue.id) ? t(["已用", "Used"]) : t(["标记已用", "Mark used"])}
          </label>
        </div>
      </li>)}
    </ol>
  );
  const summary = rows && (
    <div className={styles.completion}>
      <div className={styles.stamp} aria-hidden="true"><span>✓</span><small>CASE {case001.number}</small></div>
      <div>
        <p className={styles.kicker}>{t(["匹配已核实", "Matches verified"])}</p>
        <p>{t(case001.title)} · {t(["所有匹配均符合线索。", "Every match fits the clues."])}</p>
      </div>
      <table className={styles.results}>
        <thead><tr>{case001.categories.map(category => <th scope="col" key={category.id}>{t(category.label)}</th>)}</tr></thead>
        <tbody>{rows.map(([person, ...matches]) => <tr key={person}><th scope="row">{labels.entity(person)}</th>
          {matches.map(match => <td key={match}>{labels.entity(match)}</td>)}</tr>)}</tbody>
      </table>
      <div className={styles.actions}>
        <button type="button" className={studio.button} onClick={dismissPanel}>{t(["回看工作台", "Review the grid"])}</button>
        <button type="button" className={styles.softButton} onClick={onExit}>{t(["返回案件卡", "Back to case card"])}</button>
        <button type="button" className={styles.textButton} onClick={() => {
          dismissPanel();
          setConfirmReset(true);
        }}>{t(["重开本局", "Restart case"])}</button>
      </div>
    </div>
  );

  return <section className={styles.workspace} aria-labelledby="logic-case-heading">
    <header className={styles.workspaceHeader}>
      <div>
        <CaseMeta t={t} />
        <h2 id="logic-case-heading" ref={heading} tabIndex={-1}>{t(case001.title)}</h2>
        <p>{t(["每个人只对应一个地点和一件物品。选一种工具，再点格子。", "Each person matches one place and one object. Choose a tool, then select a cell."])}</p>
      </div>
      <div className={styles.progress}>
        <label htmlFor="logic-progress">{t(["已确定", "Confirmed"])} <strong>{confirmed} / {total}</strong> {t(["组", "matches"])}</label>
        <progress id="logic-progress" value={confirmed} max={total} />
      </div>
    </header>
    <div className={styles.workspaceGrid}>
      <aside className={styles.clues} aria-labelledby="logic-clues-heading">
        <div className={styles.clueHeading}>
          <h3 id="logic-clues-heading">{t(["线索", "Clues"])}</h3>
          <span>{String(case001.clues.length).padStart(2, "0")} {t(["条", "items"])}</span>
        </div>
        {clues}
      </aside>
      <div className={styles.bench}>
        <div className={styles.paperBoard}>
          <div className={styles.boardHeading}>
            <h3>{t(["推理工作台", "Deduction workbench"])}</h3>
            <span className={`${styles.kicker} ${styles.matrixCount}`}>0{board.matrices.indexOf(matrix) + 1} / 03</span>
            <button type="button" className={`${styles.softButton} ${styles.clueToggle}`} aria-haspopup="dialog"
              onClick={() => setPanel({ kind: "clues" })}>
              {t(["线索", "Clues"])} ({case001.clues.length})
            </button>
          </div>
          <MatrixView id="logic-case" board={board} active={matrix} grid={grid} labels={labels} t={t} locked={Boolean(rows)}
            onSelect={setMatrix} onCell={mark} />
          <Legend t={t} />
        </div>
        <div ref={statusBox} tabIndex={-1} className={styles.feedback} role="status" data-error={status?.error || undefined}>{status?.text}</div>
        {resetControl}
        {resetPrompt}
        <div className={styles.actionBar}>
          <ToolPicker tool={tool} t={t} onSelect={setTool} disabled={Boolean(rows)} />
          <div className={styles.submit}>
            <button type="button" className={styles.softButton} disabled={Boolean(rows) || !state.previous.length} onClick={() => update(undo(state))}>
              <span aria-hidden="true">↶</span> {t(["撤销", "Undo"])}
            </button>
            <button type="button" className={styles.softButton} disabled={Boolean(rows) || !state.next.length} onClick={() => update(redo(state))}>
              <span aria-hidden="true">↷</span> {t(["重做", "Redo"])}
            </button>
            <button type="button" ref={checkAction} className={`${studio.button} ${styles.check}`} onClick={finish}>
              {rows ? t(["查看结案", "View summary"]) : t(["检查我的答案", "Check my answer"])}
            </button>
          </div>
        </div>
      </div>
    </div>
    {active && panel?.kind === "clues" && <CasePanel title={t(["线索", "Clues"])} t={t} onDismiss={dismissPanel}>{clues}</CasePanel>}
    {active && panel?.kind === "source" && <CasePanel title={t(["标记来源", "Mark source"])} t={t} onDismiss={dismissPanel}>
      <SourceNote board={board} grid={grid} cell={panel.cell} labels={labels} t={t} />
    </CasePanel>}
    {active && panel?.kind === "summary" && <CasePanel title={t(["推理完成", "Case solved"])} t={t} onDismiss={dismissPanel}>{summary}</CasePanel>}
  </section>;
}
