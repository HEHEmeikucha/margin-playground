"use client";

import { useEffect, useReducer, useRef, useState } from "react";
import { ArrowRight, Clock3, RotateCcw } from "lucide-react";
import { Register } from "../studio/studio-ui";
import { useEdition } from "../edition";
import studio from "../studio/studio.module.css";
import {
  countUsedWords, drawWords, reduceWordGame, ROUND_SECONDS, STORY_LIMIT, writingUnits
} from "./word-playground-rules";
import styles from "./word-playground.module.css";

function formatTime(seconds: number): string {
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

export function WordPlayground() {
  const en = useEdition() === "en";
  const text = (zh: string, english: string) => en ? english : zh;
  const [game, dispatch] = useReducer(reduceWordGame, { phase: "ready" });
  const [isComposing, setIsComposing] = useState(false);
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const keepDraftRef = useRef<HTMLButtonElement>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);
  const { phase } = game;

  const isPlaying = phase === "playing";
  const activeDeadline = isPlaying ? game.deadline : null;
  const hasResult = phase === "submitted" || phase === "expired";
  const words = phase === "ready" ? null : game.words;
  const draft = phase === "ready" ? "" : game.story;
  const remaining = phase === "ready" ? ROUND_SECONDS : game.remaining;
  const confirmRedraw = isPlaying && game.confirmRedraw;
  const units = writingUnits(draft);
  const unitLabel = text("个写作单位", units.length === 1 ? "writing unit" : "writing units");

  useEffect(() => {
    if (activeDeadline === null) return;

    const syncClock = () => dispatch({ type: "tick", now: Date.now() });
    syncClock();
    const interval = window.setInterval(syncClock, 200);
    document.addEventListener("visibilitychange", syncClock);
    window.addEventListener("focus", syncClock);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", syncClock);
      window.removeEventListener("focus", syncClock);
    };
  }, [activeDeadline]);

  useEffect(() => {
    if (phase === "playing") {
      (confirmRedraw ? keepDraftRef.current : editorRef.current)?.focus();
    } else if (phase !== "ready") {
      resultRef.current?.focus();
    }
  }, [phase, words, confirmRedraw]);

  function newWords(type: "start" | "redraw" | "discard") {
    setIsComposing(false);
    dispatch({ type, words: drawWords(words ?? []), now: Date.now() });
  }

  function keepDraft() {
    dispatch({ type: "cancel-redraw", now: Date.now() });
  }

  return (
    <section className={styles.game} aria-labelledby="word-playground-title">
      <div className={`${studio.meta} ${styles.jobTicket}`}><span lang="en">Writing proof / 02</span><Register /></div>
      <header className={styles.header}>
        <h2 id="word-playground-title" className={styles.title}>{text("三个词。", "Three words. ")}<em>{text("一个小故事。", "One tiny story.")}</em></h2>
        <div className={`${studio.meta} ${styles.clock}`} role="timer" aria-label={`${text("剩余时间", "Time left")} ${formatTime(remaining)}`}>
          <Clock3 size={17} aria-hidden="true" />
          <span>{formatTime(remaining)}</span>
        </div>
      </header>

      <div className={styles.progress} aria-hidden="true">
        <span style={{ width: `${remaining / ROUND_SECONDS * 100}%` }} />
      </div>

      {!en && <p>当前游戏使用英文词汇。</p>}
      <ul className={styles.prompts} aria-label={text("英文提示词", "Prompt words")}>
        {(words ?? ["?", "?", "?"]).map((word, index) => <li key={index} lang="en">{word}</li>)}
      </ul>

      {phase !== "ready" && (
        <div className={styles.writing}>
          <div className={`${studio.meta} ${styles.writingHeader}`}>
            <label htmlFor="word-playground-story">{text("你的故事", "Your story")}</label>
            <span>{units.length} {unitLabel}</span>
          </div>
          <textarea
            className={studio.field}
            id="word-playground-story"
            ref={editorRef}
            rows={6}
            maxLength={STORY_LIMIT}
            value={draft}
            readOnly={!isPlaying}
            placeholder={text("从前……", "Once upon a time...")}
            onCompositionStart={() => setIsComposing(true)}
            onCompositionEnd={() => setIsComposing(false)}
            onChange={(event) => dispatch({ type: "write", story: event.currentTarget.value, now: Date.now() })}
          />
        </div>
      )}

      {hasResult && (
        <div className={styles.result}>
          <h3 ref={resultRef} tabIndex={-1} aria-describedby="word-playground-result">
            {phase === "submitted" ? text("本轮完成", "Round complete") : text("时间到", "Time is up")}
          </h3>
          <p id="word-playground-result">
            {units.length} {unitLabel} / {text(`用了 ${countUsedWords(units, game.words)} / 3 个英文提示词`, `${countUsedWords(units, game.words)} of 3 prompt words used`)}
          </p>
        </div>
      )}

      {confirmRedraw ? (
        <div
          className={`${styles.actions} ${styles.confirm}`}
          role="group"
          aria-labelledby="word-playground-redraw"
          onKeyDown={(event) => { if (event.key === "Escape") keepDraft(); }}
        >
          <strong id="word-playground-redraw">{text("丢弃这份草稿？", "Discard this draft?")}</strong>
          <button className={`${studio.button} ${studio.quiet}`} type="button" ref={keepDraftRef} onClick={keepDraft}>{text("继续写", "Keep writing")}</button>
          <button className={studio.button} type="button" onClick={() => newWords("discard")}>
            <RotateCcw size={15} aria-hidden="true" /> {text("丢弃并换词", "Discard and redraw")}
          </button>
        </div>
      ) : (
        <div className={styles.actions}>
          {isPlaying ? (
            <>
              <button
                className={studio.button}
                type="button"
                disabled={!draft.trim() || isComposing}
                onClick={() => dispatch({ type: "submit", now: Date.now() })}
              >
                {text("提交故事", "Submit story")} <ArrowRight size={16} aria-hidden="true" />
              </button>
              <button className={`${studio.button} ${studio.quiet}`} type="button" disabled={isComposing} onClick={() => newWords("redraw")}>
                <RotateCcw size={15} aria-hidden="true" /> {text("换一组词", "New words")}
              </button>
            </>
          ) : (
            <button className={studio.button} type="button" onClick={() => newWords("start")}>
              {hasResult ? text("再玩一轮", "Play again") : text("开始一轮", "Start a round")}
              {hasResult ? <RotateCcw size={15} aria-hidden="true" /> : <ArrowRight size={16} aria-hidden="true" />}
            </button>
          )}
        </div>
      )}
    </section>
  );
}