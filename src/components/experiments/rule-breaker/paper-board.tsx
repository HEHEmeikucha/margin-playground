import type { Ref } from "react";
import { cellKey, type Level, type Piece, type Rule, type World } from "@/experiments/rule-breaker/engine";
import type { Locale } from "@/lib/locale";
import { wordLabel } from "./word-labels";
import styles from "./paper-board.module.css";

// These paths and shared-cell offsets are taken from the approved CASE 001 plate.
const wall = "M-34-28H29L35-23V25L-27 29L-35 22Z";
const wallOpening = "M-30.5-24.5H27.5L31.5-21V21.7L-25.8 25.4L-31.4 20.5Z";
const silhouettes = {
  WALL: wall,
  MOTE: "M-20-13C-12-21 1-24 10-20L6-11L18-14C24-8 26 2 20 12C16 21 5 25-6 23C-18 21-25 13-24 2C-24-4-23-9-20-13Z",
  STAR: "M-5-28L6-9L27-7L11 6L15 28L-2 15L-23 22L-15 3L-29-12L-8-11Z M-1-4L4 1L0 7L-5 2Z",
  BOX: "M-23-22H23L26-19V22H-22L-26 18V-22Z M-21-18H21V18H-21Z"
};
const card = "M-33-12 29-13 34-8 33.5 10 -28 12 -34 7Z";

export function PaperBoard({ level, world, locale, inspected, boardRef, describedBy }: {
  level: Pick<Level, "width" | "height">;
  world: World;
  locale: Locale;
  inspected: Rule | undefined;
  boardRef: Ref<HTMLDivElement>;
  describedBy: string;
}) {
  const { width, height } = level;
  const en = locale === "en";
  const dividers = [
    ...Array.from({ length: width - 1 }, (_, index) => `M${index + 1} 0V${height}`),
    ...Array.from({ length: height - 1 }, (_, index) => `M0 ${index + 1}H${width}`)
  ].join(" ");
  const cells = new Map<string, Piece[]>();
  for (const piece of world.pieces) {
    const key = cellKey(piece.at);
    const occupants = cells.get(key);
    if (occupants) occupants.push(piece);
    else cells.set(key, [piece]);
  }

  const description = [...cells.values()].map(occupants => {
    const [x, y] = occupants[0].at;
    const contents = occupants.map(piece => piece.kind === "word"
      ? `${en ? "word: " : "词卡："}${wordLabel(locale, piece.token)}`
      : `${en ? "object: " : "实体："}${wordLabel(locale, piece.noun)}`);
    return en
      ? `Row ${y + 1}, column ${x + 1}: ${contents.join(", ")}`
      : `第 ${y + 1} 行，第 ${x + 1} 列：${contents.join("、")}`;
  }).join(en ? "; " : "；");

  return (
    <div className={styles.viewport}>
      <div
        className={styles.board}
        lang={locale}
        tabIndex={0}
        ref={boardRef}
        role="img"
        aria-label={description}
        aria-describedby={describedBy}
        style={{
          gridTemplateColumns: `repeat(${width}, minmax(0, 1fr))`,
          minInlineSize: `${width * 2.5}rem`
        }}
      >
        <svg className={styles.dividers} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true">
          <path d={dividers} vectorEffect="non-scaling-stroke" />
        </svg>
        {Array.from({ length: width * height }, (_, index) => {
          const key = cellKey([index % width, Math.floor(index / width)]);
          const occupants = cells.get(key) ?? [];
          const shared = occupants.length > 1;
          return (
            <div className={styles.cell} key={key} data-cell={key} data-shared={shared || undefined} aria-hidden="true">
              {!shared && <span className={styles.dot} />}
              {occupants.map(piece => {
                if (piece.kind === "word") {
                  const operator = piece.token === "IS";
                  return (
                    <span className={styles.word} key={piece.id} data-piece={piece.id}
                      data-long={en && piece.token.length > 6 || undefined}
                      data-marked={inspected?.sources.includes(piece.id) || undefined}>
                      <svg viewBox="-39 -39 78 78">
                        <g transform={shared ? "translate(0 18)" : undefined}>
                          <g transform={operator ? "scale(.52 1)" : undefined}>
                            <path className={styles.paperEdge} d={card} transform="translate(0 1.4)" />
                            <path className={styles.paperFace} d={card} />
                          </g>
                        </g>
                      </svg>
                      <span>{wordLabel(locale, piece.token)}</span>
                    </span>
                  );
                }

                const { noun } = piece;
                const blocked = world.attributes[noun].has("BLOCK");
                const d = noun === "WALL" && !blocked ? `${wall} ${wallOpening}` : silhouettes[noun];
                const placement = !shared ? undefined : noun === "MOTE" ? "translate(0 18) scale(.66)" : "translate(0 -18) scale(.54)";
                return (
                  <svg className={styles.object} key={piece.id} data-piece={piece.id} data-noun={noun}
                    data-blocked={blocked} data-marked={inspected?.noun === noun || undefined} viewBox="-39 -39 78 78">
                    <path d={d} transform={placement} fillRule="evenodd" />
                  </svg>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}
