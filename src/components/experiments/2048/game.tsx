"use client";

import { useEffect, useId, useReducer, useRef, useState } from "react";
import { moveWithMotion, newGame, undo } from "@/experiments/2048/engine";
import type { Direction, GameState, MoveMotion } from "@/experiments/2048/types";
import { useEdition } from "../../edition";
import studio from "../../studio/studio.module.css";
import { GameBoard } from "./game-board";
import { GameControls } from "./game-controls";
import { GameStats } from "./game-stats";
import styles from "./game.module.css";

type Feedback =
  | { type: "deal" }
  | { type: "move"; direction: Direction; motion: MoveMotion; scoreGain: number; firstWin: boolean };
type Phase = "slide" | "land";
type MoveAction = { type: "move"; direction: Direction; samples: readonly number[]; animate: boolean };
type View = {
  game: GameState | null;
  feedback: Feedback | null;
  revision: number;
  phase: Phase | null;
  queued: MoveAction | null;
};
type Action =
  | { type: "initialize" | "restart"; samples: readonly number[] }
  | MoveAction
  | { type: "advance"; phase: Phase; revision: number; skipMotion?: boolean }
  | { type: "clear-queue" }
  | { type: "undo" };

const idle = { phase: null, queued: null };
const initialView: View = { game: null, feedback: null, revision: 0, ...idle };
const slideMs = 145;
const landMs = 110;
const reducedMotion = "(prefers-reduced-motion: reduce)";
const roll = (count: number) => Array.from({ length: count }, () => Math.random());

function randomFrom(samples: readonly number[]) {
  let sample = 0;
  return () => {
    const value = samples[sample++];
    if (value === undefined) throw new Error("A 2048 action ran out of random samples.");
    return value;
  };
}

function playMove(view: View, action: MoveAction): View {
  const before = view.game;
  if (!before) return view;
  const result = moveWithMotion(before, action.direction, randomFrom(action.samples));
  if (!result) return view;
  const { game, motion } = result;
  return {
    game,
    revision: view.revision + 1,
    phase: action.animate ? "slide" : null,
    queued: null,
    feedback: {
      type: "move",
      direction: action.direction,
      motion,
      scoreGain: game.current.score - before.current.score,
      firstWin: !before.hasEverWon && game.hasEverWon
    }
  };
}

function reduceView(view: View, action: Action): View {
  switch (action.type) {
    case "initialize":
      if (view.game) return view;
      return { game: newGame(randomFrom(action.samples)), feedback: { type: "deal" }, revision: view.revision + 1, ...idle };
    case "restart":
      return { game: newGame(randomFrom(action.samples), view.game?.bestScore), feedback: { type: "deal" },
        revision: view.revision + 1, ...idle };
    case "undo": {
      if (!view.game) return view;
      const game = undo(view.game);
      return game === view.game ? view : { ...view, game, feedback: null, ...idle };
    }
    case "move":
      return view.phase && action.animate ? { ...view, queued: action } : playMove(view, action);
    case "advance": {
      if (action.revision !== view.revision || action.phase !== view.phase) return view;
      if (action.phase === "slide" && !action.skipMotion) return { ...view, phase: "land" };
      const ready = { ...view, ...idle };
      return view.queued ? playMove(ready, { ...view.queued, animate: !action.skipMotion }) : ready;
    }
    case "clear-queue":
      return view.queued ? { ...view, queued: null } : view;
  }
}

export function Game2048() {
  const locale = useEdition();
  const en = locale === "en";
  const titleId = useId();
  const instructionsId = useId();
  const guideId = useId();
  const boardRef = useRef<HTMLDivElement>(null);
  const [view, dispatch] = useReducer(reduceView, initialView);
  const [confirming, setConfirming] = useState(false);
  const { game, feedback, revision, phase } = view;
  const sliding = phase === "slide";
  const snapshot = sliding ? game?.previous : game?.current;
  const lastMove = feedback?.type === "move" ? feedback : null;

  useEffect(() => {
    // Deal on the client so the server and first client render use the same board.
    dispatch({ type: "initialize", samples: roll(4) });
  }, []);

  useEffect(() => {
    if (!phase) return;
    const preference = window.matchMedia(reducedMotion);
    const settleIfReduced = () => {
      if (preference.matches) dispatch({ type: "advance", phase, revision, skipMotion: true });
    };
    settleIfReduced();
    preference.addEventListener("change", settleIfReduced);
    // The slide normally advances on animationend; the timer also covers a canceled animation.
    const timer = window.setTimeout(() => dispatch({ type: "advance", phase, revision }),
      phase === "slide" ? slideMs + 80 : landMs);
    return () => {
      preference.removeEventListener("change", settleIfReduced);
      window.clearTimeout(timer);
    };
  }, [phase, revision]);

  function restart() {
    dispatch({ type: "restart", samples: roll(4) });
    setConfirming(false);
    boardRef.current?.focus();
  }

  return (
    <section className={styles.game} aria-labelledby={titleId}>
      <div className={styles.play}>
        <header className={styles.heading}>
          <p className={studio.meta} lang="en">Play / 006</p>
          <h2 id={titleId}>{en ? "Number Sediment" : "数字沉积"}</h2>
          <p className={styles.deck}>{en ? "A small space for numbers to grow." : "在有限的空间里，让数字不断生长。"}</p>
        </header>
        <GameStats en={en} score={snapshot?.score ?? 0} maxTile={snapshot ? Math.max(...snapshot.board) : null}
          scoreGain={sliding ? 0 : lastMove?.scoreGain ?? 0} revision={revision} />
        <GameBoard boardRef={boardRef} board={snapshot?.board}
          deal={feedback?.type === "deal"} motion={lastMove?.motion} direction={lastMove?.direction}
          slideDuration={sliding ? slideMs : null}
          onSlideEnd={() => dispatch({ type: "advance", phase: "slide", revision })}
          disabled={!snapshot || snapshot.gameOver || confirming} revision={revision}
          label={en ? "2048 game board" : "2048 游戏棋盘"} emptyLabel={en ? "Empty" : "空格"} instructionsId={instructionsId}
          onMove={direction => dispatch({ type: "move", direction, samples: roll(2),
            animate: !window.matchMedia(reducedMotion).matches })} />
        <GameControls en={en} ready={!!game} canUndo={!!game?.previous} confirming={confirming}
          onUndo={() => {
            dispatch({ type: "undo" });
            boardRef.current?.focus();
          }}
          onRestartRequest={() => {
            if (game?.current.moves) {
              dispatch({ type: "clear-queue" });
              setConfirming(true);
            } else {
              restart();
            }
          }}
          onRestart={restart} onCancel={() => setConfirming(false)} />
        <div className={styles.feedback} role="status">
          {!sliding && lastMove?.firstWin && (
            <p data-note="win">{snapshot?.gameOver
              ? (en ? "You made 2048!" : "达成 2048！")
              : (en ? "You made 2048! Keep playing for a bigger number." : "达成 2048！还可以继续挑战更大的数字。")}</p>
          )}
          {snapshot?.gameOver && <p>{en ? "No moves left. Undo or start a new game." : "没有可移动的方向了。可以撤销或重新开始。"}</p>}
        </div>
      </div>
      <aside className={styles.guide} aria-labelledby={guideId}>
        <h3 className={studio.meta} id={guideId}>{en ? "How to play" : "玩法说明"}</h3>
        <p id={instructionsId}>
          {en ? "Focus the board and use the arrow keys, or swipe within the board." : "聚焦棋盘后按方向键，或在棋盘内上下左右滑动。"}
        </p>
        <p>{en ? "Slide matching numbers together to merge them. Make 2048, then keep playing for a bigger tile."
          : "滑动时，相同数字碰到一起就会合并。合出 2048 后，还能继续挑战更大的数字。"}</p>
      </aside>
    </section>
  );
}
