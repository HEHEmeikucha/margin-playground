"use client";

import { useCallback, useEffect, useId, useReducer, useRef, useState } from "react";
import {
  Asterisk, Check, Cloud, Diamond, Flower, Heart, Leaf, Moon, RotateCcw, Snowflake, Star, Sun, Zap, type LucideIcon
} from "lucide-react";
import {
  canFlip, cardCounts, difficulties, elapsedSeconds, mismatchDelay, newRound, reduceRound, shuffleDeck,
  type Difficulty, type Face
} from "@/experiments/memory-match/game";
import { useEdition } from "../../edition";
import { Register } from "../../studio/studio-ui";
import studio from "../../studio/studio.module.css";
import styles from "./memory-match.module.css";

const symbols: Record<Face, { Icon: LucideIcon; zh: string; en: string }> = {
  sun: { Icon: Sun, zh: "太阳", en: "Sun" },
  moon: { Icon: Moon, zh: "月亮", en: "Moon" },
  star: { Icon: Star, zh: "星星", en: "Star" },
  flower: { Icon: Flower, zh: "花朵", en: "Flower" },
  diamond: { Icon: Diamond, zh: "菱形", en: "Diamond" },
  bolt: { Icon: Zap, zh: "闪电", en: "Lightning" },
  cloud: { Icon: Cloud, zh: "云朵", en: "Cloud" },
  leaf: { Icon: Leaf, zh: "叶子", en: "Leaf" },
  snowflake: { Icon: Snowflake, zh: "雪花", en: "Snowflake" },
  heart: { Icon: Heart, zh: "爱心", en: "Heart" }
};

function formatTime(seconds: number) {
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

export function MemoryMatch() {
  const en = useEdition() === "en";
  const text = (zh: string, english: string) => en ? english : zh;
  const difficultyLabels: Record<Difficulty, string> = {
    easy: text("简单", "Easy"), normal: text("普通", "Normal"), hard: text("困难", "Hard")
  };
  const legendId = useId();
  const [round, dispatch] = useReducer(reduceRound, undefined, () => newRound());
  const [now, setNow] = useState(0);
  const lastDecks = useRef<Partial<Record<Difficulty, readonly Face[]>>>({});
  const { difficulty, open, matched, moves, startedAt, finishedAt } = round;
  const count = cardCounts[difficulty];
  const pairTotal = count / 2;
  const matchedPairs = matched.length / 2;
  const complete = finishedAt !== null;
  const time = formatTime(elapsedSeconds(round, now));

  const startRound = useCallback((level: Difficulty) => {
    const deck = shuffleDeck(level, lastDecks.current[level]);
    lastDecks.current[level] = deck;
    dispatch({ type: "reset", difficulty: level, deck });
  }, []);

  useEffect(() => {
    if (!lastDecks.current.easy) startRound("easy");
  }, [startRound]);

  useEffect(() => {
    if (startedAt === null || finishedAt !== null) return;
    const syncClock = () => setNow(performance.now());
    const interval = window.setInterval(syncClock, 250);
    document.addEventListener("visibilitychange", syncClock);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", syncClock);
    };
  }, [startedAt, finishedAt]);

  useEffect(() => {
    if (open.length !== 2) return;
    const timeout = window.setTimeout(() => dispatch({ type: "cover", open }), mismatchDelay);
    return () => window.clearTimeout(timeout);
  }, [open]);

  function flip(index: number) {
    if (!canFlip(round, index)) return;
    const at = performance.now();
    if (startedAt === null) setNow(at);
    dispatch({ type: "flip", index, now: at });
  }

  const feedback = {
    ready: round.deck
      ? text("已随机洗牌。翻开第一张牌，计时开始。", "Cards shuffled. Flip your first card to start the timer.")
      : text("正在洗牌…", "Shuffling…"),
    first: text("再翻一张，试着找出相同图案。", "Flip another card to find its match."),
    match: text(`配对成功！已找到 ${matchedPairs} / ${pairTotal} 对。`, `A match! ${matchedPairs} of ${pairTotal} pairs found.`),
    miss: text("图案不同，这两张牌会自动盖回。", "No match. These two cards will turn back over."),
    retry: text("两张牌已盖回，请再试一次。", "Cards covered. Pick two more to try again."),
    complete: text(`全部配对成功！用时 ${time}，共 ${moves} 步。`, `All pairs found! ${time} · ${moves} moves.`)
  }[round.feedback];

  return (
    <section className={styles.game} aria-labelledby={legendId}>
      <header className={`${studio.meta} ${styles.ticket}`} lang="en">
        <span>Card study / 004</span>
        <Register />
      </header>
      <div className={styles.layout}>
        <div className={styles.controls}>
          <div>
            <h2 id={legendId} className={styles.title}>{text("找到每一对。", "Find every pair.")}</h2>
            <p className={styles.instructions}>{text("相同图案会留在桌面上。每翻两张牌，记一步。", "Matching cards stay face up. Every two flips count as one move.")}</p>
          </div>
          <fieldset className={styles.difficulty}>
            <legend className={studio.meta}>{text("难度", "Difficulty")}</legend>
            <div className={styles.options}>
              {difficulties.map(level => (
                <label className={styles.option} key={level}>
                  <input
                    className="sr-only"
                    type="radio"
                    name={`${legendId}-difficulty`}
                    checked={level === difficulty}
                    onChange={() => startRound(level)}
                  />
                  <span><strong>{difficultyLabels[level]}</strong><small>{text(`${cardCounts[level]} 张`, `${cardCounts[level]} cards`)}</small></span>
                </label>
              ))}
            </div>
          </fieldset>
          <dl className={styles.stats}>
            <div><dt className={studio.meta}>{text("用时", "Time")}</dt><dd><span role="timer">{time}</span></dd></div>
            <div><dt className={studio.meta}>{text("步数", "Moves")}</dt><dd>{moves}</dd></div>
            <div><dt className={studio.meta}>{text("配对", "Pairs")}</dt><dd>{matchedPairs}/{pairTotal}</dd></div>
          </dl>
          <button
            type="button"
            className={`${studio.button} ${complete ? "" : studio.quiet}`}
            onClick={() => startRound(difficulty)}
          >
            <RotateCcw size={15} aria-hidden="true" />
            {complete ? text("再玩一局", "Play again") : text("重新开始", "Restart")}
          </button>
        </div>

        <div className={styles.stage}>
          <div
            className={`${styles.board} ${difficulty === "hard" ? styles.hard : ""}`}
            data-round-started={startedAt !== null}
            role="group"
            aria-label={text("记忆翻牌牌面", "Memory match board")}
          >
            {Array.from({ length: count }, (_, index) => {
              const isMatched = matched.includes(index);
              const isOpen = isMatched || open.includes(index);
              const face = round.deck?.[index];
              const symbol = face ? symbols[face] : undefined;
              const Icon = symbol?.Icon;
              const { zh, en: name } = (isOpen && symbol) || { zh: "未翻开", en: "Face down" };
              const label = text(`第 ${index + 1} 张：${zh}${isMatched ? "，已配对" : ""}`, `Card ${index + 1}: ${name}${isMatched ? ", matched" : ""}`);
              const number = String(index + 1).padStart(2, "0");

              return (
                <button
                  key={index}
                  type="button"
                  className={styles.card}
                  data-face={isMatched ? "matched" : isOpen ? "up" : "down"}
                  aria-label={label}
                  aria-disabled={!canFlip(round, index)}
                  tabIndex={isMatched ? -1 : 0}
                  onClick={() => flip(index)}
                >
                  <span className={styles.flipper} aria-hidden="true">
                    <span className={`${styles.side} ${styles.back}`}>
                      <span className={styles.number}>{number}</span>
                      <Asterisk className={styles.symbol} />
                    </span>
                    <span className={`${styles.side} ${styles.front}`}>
                      <span className={styles.number}>{number}</span>
                      {Icon && <Icon className={styles.symbol} />}
                      {isMatched && <Check className={styles.check} />}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
          <p className={`${styles.feedback} ${complete ? styles.complete : ""}`} role="status">
            {complete && <Check size={18} aria-hidden="true" />}{feedback}
          </p>
        </div>
      </div>
    </section>
  );
}
