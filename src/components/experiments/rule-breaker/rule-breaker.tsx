"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from "lucide-react";
import { useEdition } from "@/components/edition";
import studio from "@/components/studio/studio.module.css";
import { case001 } from "@/experiments/rule-breaker/case-001";
import { act, start, type Action, type Direction, type Notice, type Rule, type Token } from "@/experiments/rule-breaker/engine";
import { PaperBoard } from "./paper-board";
import { wordLabel } from "./word-labels";
import styles from "./rule-breaker.module.css";

const arrows = { up: ArrowUp, down: ArrowDown, left: ArrowLeft, right: ArrowRight };
const directions: readonly Direction[] = ["up", "left", "down", "right"];
const keys = new Map<string, Direction>([
  ["ArrowUp", "up"], ["ArrowDown", "down"], ["ArrowLeft", "left"], ["ArrowRight", "right"],
  ["w", "up"], ["s", "down"], ["a", "left"], ["d", "right"]
]);
const zhDirections: Record<Direction, string> = { up: "向上", down: "向下", left: "向左", right: "向右" };
const notices: Record<Notice, readonly [string, string]> = {
  edge: ["棋盘边缘，未移动。", "Board edge. No move."],
  blocked: ["这条路被挡住了。", "That way is blocked."],
  "no-control": ["当前没有可控制的物体。可以撤销或重开。", "Nothing is controlled. Undo or restart to continue."],
  "multiple-control": ["当前预览只支持控制一个物体。可以撤销或重开。", "This preview supports one controlled object. Undo or restart."],
  won: ["已经抵达星星。", "You already reached the star."],
  undo: ["已撤销。", "Move undone."],
  redo: ["已重做。", "Move redone."],
  restart: ["已恢复初始棋盘。", "The starting board is restored."]
};

export function RuleBreaker() {
  const locale = useEdition();
  const en = locale === "en";
  const t = (zh: string, english: string) => en ? english : zh;
  const label = (token: Token) => wordLabel(locale, token);
  const sentence = (rule: Rule) => `${label(rule.noun)} ${label("IS")} ${label(rule.property)}`;
  const [session, setSession] = useState(() => start(case001));
  const { world } = session;
  const [selected, setSelected] = useState<string | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const restartRef = useRef<HTMLDialogElement>(null);

  function dispatch(action: Action) {
    setSession(previous => act(case001, previous, action));
  }

  function handleKey(event: KeyboardEvent<HTMLElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || restartRef.current?.open || event.defaultPrevented) return;
    if (event.target instanceof HTMLElement && event.target.closest("a, dialog")) return;
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    const direction = keys.get(key);
    if (direction) {
      event.preventDefault();
      if (!world.won) dispatch({ type: "move", direction });
    } else if (key === "z" || key === "y" || key === "r") {
      event.preventDefault();
      if (event.repeat) return;
      if (key === "r") restartRef.current?.showModal();
      else dispatch({ type: key === "y" || event.shiftKey ? "redo" : "undo" });
    }
  }

  const recent = [...session.formed, ...session.broken].map(rule =>
    `${sentence(rule)} — ${session.formed.includes(rule) ? t("恢复或形成", "active") : t("失效", "inactive")}.`
  );
  const shownRules = [...world.rules, ...session.broken];
  const inspected = shownRules.find(rule => rule.id === selected);
  const fresh = new Set(session.formed.map(rule => rule.id));
  const broken = new Set(session.broken.map(rule => rule.id));
  const notice = session.notice ? notices[session.notice][en ? 1 : 0] : "";

  return (
    <section className={styles.folio} aria-labelledby="rule-breaker-case" onKeyDown={handleKey}>
      <header className={styles.caseHeader}>
        <p className={studio.meta}>CASE 001</p>
        <h2 id="rule-breaker-case">{t("那堵不算墙的墙", "The Wall That Wasn’t")}</h2>
        <p>{t("到达星星。现在，墙挡住了路。", "Reach the star. For now, the walls block your way.")}</p>
      </header>
      <div className={styles.workbench}>
        <section className={styles.playfield} aria-labelledby="board-title">
          <div className={styles.caption}>
            <h3 id="board-title"><span className={`${studio.meta} ${styles.figureNumber}`} aria-hidden="true">01</span>{t("棋盘", "Board")}</h3>
            <span className={studio.meta}>{case001.width} × {case001.height}</span>
          </div>
          <PaperBoard level={case001} world={world} locale={locale} inspected={inspected} boardRef={boardRef} describedBy="board-help" />
          <div className={styles.feedback} role="status" aria-atomic="true" data-complete={world.won}
            data-collision={session.notice === "blocked" || session.notice === "edge"}>
            {world.won && <strong className={`${studio.meta} ${styles.stamp}`}>{t("已抵达星星", "Star reached")}</strong>}
            {recent.length > 0 && <p>{recent.join(" ")}</p>}
            {notice && <p>{notice}</p>}
            {!world.won && !recent.length && !notice && <p>{t("观察词卡与物体的变化。", "Watch how the word cards affect the objects.")}</p>}
          </div>
          <p id="board-help" className={styles.help}>{t(
            "点棋盘或用 Tab 聚焦，再用方向键 / WASD。也可点下方方向键。",
            "Focus the board for arrow keys or WASD. You can also use the direction buttons."
          )}</p>

          <div className={styles.controls}>
            <div className={styles.dpad} role="group" aria-label={t("移动方向", "Movement")}>
              {directions.map(direction => {
                const Arrow = arrows[direction];
                return (
                  <button type="button" className={`${studio.button} ${studio.quiet}`} key={direction} data-direction={direction}
                    aria-label={t(zhDirections[direction], `Move ${direction}`)}
                    disabled={world.won} onClick={() => dispatch({ type: "move", direction })}>
                    <Arrow size={16} aria-hidden="true" />
                  </button>
                );
              })}
            </div>
            <div className={styles.history} role="group" aria-label={t("局内操作", "Session actions")}>
              <button type="button" className={`${studio.button} ${studio.quiet}`} aria-keyshortcuts="Z" disabled={!session.past.length} onClick={() => {
                dispatch({ type: "undo" });
                boardRef.current?.focus();
              }}>{t("撤销", "Undo")} <kbd>Z</kbd></button>
              <button type="button" className={`${studio.button} ${studio.quiet}`} aria-keyshortcuts="Y Shift+Z" disabled={!session.future.length} onClick={() => {
                dispatch({ type: "redo" });
                boardRef.current?.focus();
              }}>{t("重做", "Redo")} <kbd>Y</kbd></button>
              <button type="button" className={`${studio.button} ${studio.quiet}`} aria-keyshortcuts="R" onClick={() => restartRef.current?.showModal()}>
                {t("重开", "Restart")} <kbd>R</kbd>
              </button>
            </div>
          </div>
        </section>

        <aside className={styles.inspector} aria-labelledby="rules-title">
          <div className={styles.caption}>
            <h3 id="rules-title"><span className={`${studio.meta} ${styles.figureNumber}`} aria-hidden="true">02</span>{t("规则观察器", "Rule inspector")}</h3>
            <span className={`${studio.meta} ${studio.status}`}>{t(`${world.rules.length} 条有效`, `${world.rules.length} active`)}</span>
          </div>
          <ul className={styles.rules}>
            {shownRules.map(rule => {
              const lost = broken.has(rule.id);
              const count = world.pieces.filter(piece => piece.kind === "entity" && piece.noun === rule.noun).length;
              return (
                <li key={rule.id}>
                  <button type="button" data-active={!lost} aria-pressed={inspected?.id === rule.id}
                    onClick={() => setSelected(inspected?.id === rule.id ? null : rule.id)}>
                    <strong>{sentence(rule)}</strong>
                    <small>
                      {lost ? t("已失效", "Inactive") : fresh.has(rule.id) ? t("刚生效", "Just activated") : t("有效", "Active")}
                      {" · "}{t(`${count} 个${label(rule.noun)}`, `${count} ${label(rule.noun)} ${count === 1 ? "object" : "objects"}`)}
                    </small>
                  </button>
                </li>
              );
            })}
          </ul>
          <p className={styles.help}>{t("选择一条规则，可标出来源词卡和对应实体。", "Select a rule to mark its source words and matching objects.")}</p>
        </aside>
      </div>

      <dialog ref={restartRef} className={styles.dialog} aria-labelledby="restart-title">
        <h2 id="restart-title">{t("重新开始？", "Start over?")}</h2>
        <p>{t("棋盘会回到初态，并清空本局操作记录。", "This restores the starting board and clears the move history.")}</p>
        <div className={styles.history}>
          <button type="button" className={`${studio.button} ${studio.quiet}`} autoFocus onClick={() => restartRef.current?.close()}>{t("继续玩", "Keep playing")}</button>
          <button type="button" className={studio.button} onClick={() => {
            dispatch({ type: "restart" });
            setSelected(null);
            restartRef.current?.close();
            boardRef.current?.focus();
          }}>{t("确认重开", "Confirm restart")}</button>
        </div>
      </dialog>
    </section>
  );
}
