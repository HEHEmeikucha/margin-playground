import { useRef, type CSSProperties, type KeyboardEvent, type PointerEvent, type Ref } from "react";
import { boardSize } from "@/experiments/2048/engine";
import type { Board, Direction, MoveMotion, TileTravel } from "@/experiments/2048/types";
import { GameTile, type TileMotion } from "./game-tile";
import styles from "./game.module.css";

const keyDirections = new Map<string, Direction>([
  ["ArrowUp", "up"], ["ArrowDown", "down"], ["ArrowLeft", "left"], ["ArrowRight", "right"]
]);
const cells = Array.from({ length: boardSize }, (_, index) => index);
const swipeThreshold = 24;

type Props = {
  boardRef: Ref<HTMLDivElement>;
  board: Board | undefined;
  deal: boolean;
  motion: MoveMotion | undefined;
  direction: Direction | undefined;
  slideDuration: number | null;
  disabled: boolean;
  revision: number;
  label: string;
  emptyLabel: string;
  instructionsId: string;
  onMove: (direction: Direction) => void;
  onSlideEnd: () => void;
};

function travelStyle({ from, to }: TileTravel, duration: number) {
  const row = Math.floor(from / boardSize);
  const column = from % boardSize;
  const style: CSSProperties & { "--travel-x": number; "--travel-y": number } = {
    gridRowStart: row + 1,
    gridColumnStart: column + 1,
    "--travel-x": to % boardSize - column,
    "--travel-y": Math.floor(to / boardSize) - row,
    animationDuration: `${duration}ms`
  };
  return style;
}

export function GameBoard({ boardRef, board, deal, motion, direction, slideDuration, disabled, revision,
  label, emptyLabel, instructionsId, onMove, onSlideEnd }: Props) {
  const gesture = useRef<{ id: number; x: number; y: number } | null>(null);
  const merged = !!motion?.mergedIndices.length;

  function handleKey(event: KeyboardEvent<HTMLDivElement>) {
    if (disabled || event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const direction = keyDirections.get(event.key);
    if (!direction) return;
    event.preventDefault();
    onMove(direction);
  }

  function startGesture(event: PointerEvent<HTMLDivElement>) {
    if (disabled || event.pointerType === "mouse" || !event.isPrimary || event.button !== 0 || gesture.current) return;
    const { pointerId, clientX, clientY } = event;
    event.currentTarget.setPointerCapture(pointerId);
    gesture.current = { id: pointerId, x: clientX, y: clientY };
  }

  function finishGesture(event: PointerEvent<HTMLDivElement>) {
    const start = gesture.current;
    if (start?.id !== event.pointerId) return;
    gesture.current = null;
    if (disabled) return;

    const x = event.clientX - start.x;
    const y = event.clientY - start.y;
    if (Math.max(Math.abs(x), Math.abs(y)) < swipeThreshold) return;
    onMove(Math.abs(x) >= Math.abs(y) ? (x < 0 ? "left" : "right") : (y < 0 ? "up" : "down"));
  }

  function cancelGesture(event: PointerEvent<HTMLDivElement>) {
    if (gesture.current?.id === event.pointerId) gesture.current = null;
  }

  return (
    <div ref={boardRef} className={styles.board} role="table" tabIndex={0} aria-label={label}
      aria-describedby={instructionsId} aria-busy={!board} data-direction={direction} data-merge={merged ? "" : undefined}
      onKeyDown={handleKey} onPointerDown={startGesture} onPointerUp={finishGesture}
      onPointerCancel={cancelGesture} onLostPointerCapture={cancelGesture}>
      {cells.map(row => (
        <div key={row} role="row" className={styles.row}>
          {cells.map(column => {
            const index = row * boardSize + column;
            const value = board?.[index] ?? 0;
            const effect: TileMotion | undefined = deal || index === motion?.spawnedIndex ? "spawn"
              : motion?.mergedIndices.includes(index) ? "merge" : undefined;
            return (
              <div key={column} role="cell" className={styles.cell}>
                {value && slideDuration === null
                  ? <GameTile key={effect ? revision : "still"} value={value} motion={effect} />
                  : <span className="sr-only">{value || emptyLabel}</span>}
              </div>
            );
          })}
        </div>
      ))}
      {slideDuration !== null && motion && (
        <div key={revision} className={styles.travelLayer} aria-hidden="true">
          {motion.tiles.map((tile, index) => (
            <div key={tile.from} className={styles.traveler} style={travelStyle(tile, slideDuration)}
              onAnimationEnd={index === 0 ? onSlideEnd : undefined}>
              <GameTile value={tile.value} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
