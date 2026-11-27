import { useEffect, useRef, useState } from "react";
import { practice, type Copy } from "@/experiments/logic-grid/case-001";
import { edit, makeBoard, newWorkbench, type Cell, type Matrix, type Tool } from "@/experiments/logic-grid/engine";
import studio from "../../studio/studio.module.css";
import { getLabels, Legend, MatrixView, SourceNote, ToolPicker, type Translate } from "./board";
import styles from "./logic-grid.module.css";

const board = makeBoard(practice.categories, practice.base);
const lessons: readonly { title: Copy; instruction: Copy }[] = [
  { title: ["手动排除", "Rule out a match"], instruction: [
    "小禾没去花园。选择「× 排除」，点击小禾与花园交叉的格子。",
    "Xiaohe did not visit the garden. Choose × Rule out, then select the cell for Xiaohe and Garden."
  ] },
  { title: ["观察自动排除", "See an automatic mark"], instruction: [
    "小雨去了大厅。选择「✓ 确定」，点击对应格。观察系统如何排除这一行和这一列的其他关系。",
    "Xiaoyu visited the hall. Choose ✓ Confirm and select that cell. Notice how the other matches in its row and column are ruled out."
  ] },
  { title: ["切换关系矩阵", "Switch between matrices"], instruction: [
    "先打开「人物 × 物品」看谁拿了地图，再打开「地点 × 物品」看地图在哪里。切回「人物 × 地点」，标记还在。",
    "Open People × Objects to see who took the map, then Places × Objects to see where it went. Switch back to People × Places: your marks are still there."
  ] }
];
const targets = [board.key("he", "garden"), board.key("yu", "hall")];
const tools: Tool[] = ["no", "yes"];
const sequence = [1, 2, 0];

export function Tutorial({ t, onEnter }: { t: Translate; onEnter: () => void }) {
  const [step, setStep] = useState(0);
  const [tool, setTool] = useState<Tool>("no");
  const [matrix, setMatrix] = useState(board.matrices[0]);
  const [moves, setMoves] = useState(0);
  const [state, setState] = useState(newWorkbench);
  const [message, setMessage] = useState("");
  const [inspection, setInspection] = useState<string>();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, [step]);

  const grid = state.current.grid;
  const labels = getLabels(board, practice.categories, t);
  const ready = step === 2 ? moves === sequence.length : grid.get(targets[step])?.source.rule === "manual";
  const lesson = lessons[step];

  function select(next: Matrix) {
    setMatrix(next);
    setInspection(undefined);
    setMessage("");
    if (step === 2 && next === board.matrices[sequence[moves]]) setMoves(moves + 1);
  }

  function mark(cell: Cell) {
    const existing = grid.get(cell.key);
    if (existing?.source.rule === "manual" && cell.key === targets[step]) return;
    if (existing && existing.source.rule !== "manual") {
      setInspection(cell.key);
      setMessage("");
      return;
    }
    if (step === 2 || cell.key !== targets[step] || tool !== tools[step]) {
      setMessage(t(["按这一步的说明操作，或跳过教程。", "Follow the step above, or skip the tutorial."]));
      return;
    }
    const next = edit(board, state, cell.key, tool);
    if (next.kind !== "edited") {
      setMessage(t(["练习未记录，请检查当前工具。", "The practice mark wasn’t recorded. Check the selected tool."]));
      return;
    }
    setState(next.state);
    setMessage("");
    setInspection(undefined);
  }

  return <section className={styles.training} aria-labelledby="logic-training-heading">
    <div className={styles.trainingIntro}>
      <div className={styles.trainingTop}>
        <p className={styles.kicker}>{t(["练习页", "Practice sheet"])} <span>0{step + 1} / 03</span></p>
        <button type="button" className={styles.textButton} onClick={onEnter}>{t(["跳过教程", "Skip tutorial"])}</button>
      </div>
      <h2 id="logic-training-heading" ref={heading} tabIndex={-1}>{t(lesson.title)}</h2>
      <p className={styles.trainingCopy}>{t(lesson.instruction)}</p>
      <div className={styles.stepIndex} aria-hidden="true">
        {lessons.map((item, i) => <span key={item.title[1]} data-current={i === step || undefined}>0{i + 1}</span>)}
      </div>
      <p role="status" className={styles.practiceStatus}>{message || (ready ? t(["完成。", "Step complete."]) : "")}</p>
    </div>
    <div className={styles.paperBoard}>
      <MatrixView id="logic-tutorial" board={board} active={matrix} grid={grid} labels={labels} t={t}
        onSelect={select} onCell={mark} inspected={inspection} highlight={board.cells.get(targets[step])} />
      <Legend t={t} />
      <SourceNote board={board} grid={grid} cell={inspection} labels={labels} t={t} />
      <div className={styles.lessonActions}>
        {step < 2 && <ToolPicker tool={tool} t={t} onSelect={setTool} />}
        <button type="button" className={studio.button} disabled={!ready} onClick={() => {
          if (step === 2) onEnter();
          else {
            setStep(step + 1);
            setMatrix(board.matrices[0]);
            setMessage("");
            setInspection(undefined);
          }
        }}>{step === 2 ? t(["进入案件", "Open case"]) : t(["下一步", "Next step"])} <span aria-hidden="true">→</span></button>
      </div>
    </div>
  </section>;
}
