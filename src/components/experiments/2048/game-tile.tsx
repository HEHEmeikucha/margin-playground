import { goal } from "@/experiments/2048/engine";
import styles from "./game.module.css";

export type TileMotion = "spawn" | "merge";

export function GameTile({ value, motion }: { value: number; motion?: TileMotion }) {
  const label = String(value);
  return (
    <span className={styles.tile} data-tone={Math.min(value, goal)} data-motion={motion}
      style={{ fontSize: `min(3.4rem, ${Math.min(11, 30 / label.length)}cqi)` }}>
      {label}
    </span>
  );
}
