import type { CSSProperties } from "react";
import Link from "@/components/print-link";
import { StudioShell } from "@/components/studio-shell";
import { case001 } from "@/experiments/rule-breaker/case-001";
import { cellKey, move, resolveWorld, type Direction, type Piece, type World } from "@/experiments/rule-breaker/engine";
import type { Locale } from "@/lib/locale";
import { wordLabel } from "./word-labels";
import styles from "./visual-study.module.css";

const { width, height } = case001;
const paperCut = "M2 2.5 93 2 98 6 97.5 19 6 20 2 17Z";

function advance(initial: World, ...directions: Direction[]) {
  return directions.reduce((world, direction) => {
    const result = move(case001, world, direction);
    if (!result.ok) throw new Error(`CASE 001 study: ${direction} failed (${result.reason})`);
    return result.world;
  }, initial);
}

function StudyBoard({ world, locale, captionId }: { world: World; locale: Locale; captionId: string }) {
  const en = locale === "en";
  const cells = new Map<string, Piece[]>();
  const positions = new Map(world.pieces.map(piece => [piece.id, piece.at]));
  for (const piece of world.pieces) {
    const key = cellKey(piece.at);
    const occupants = cells.get(key);
    if (occupants) occupants.push(piece);
    else cells.set(key, [piece]);
  }

  const contents = [...cells.values()].map(occupants => {
    const [x, y] = occupants[0].at;
    const names = occupants.map(piece => piece.kind === "word"
      ? `${en ? "word: " : "词卡："}${wordLabel(locale, piece.token)}`
      : `${en ? "object: " : "实体："}${wordLabel(locale, piece.noun)}`);
    return en
      ? `Row ${y + 1}, column ${x + 1}: ${names.join(", ")}`
      : `第 ${y + 1} 行，第 ${x + 1} 列：${names.join("、")}`;
  }).join(en ? "; " : "；");

  return (
    <div className={styles.boardView} tabIndex={0} role="region" aria-label={en ? "Board" : "棋盘"}>
      <div className={styles.board} role="img" aria-label={contents} aria-describedby={captionId}>
        <svg className={styles.traces} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
          {world.rules.map(rule => {
            const from = positions.get(rule.sources[0]);
            const to = positions.get(rule.sources[2]);
            if (!from || !to) throw new Error(`CASE 001 study: missing source for ${rule.id}`);
            return <line key={rule.id} data-rule={rule.noun}
              x1={from[0] + 0.5} y1={from[1] + 0.5} x2={to[0] + 0.5} y2={to[1] + 0.5}
              vectorEffect="non-scaling-stroke" />;
          })}
        </svg>
        {Array.from({ length: width * height }, (_, index) => {
          const key = cellKey([index % width, Math.floor(index / width)]);
          const occupants = cells.get(key) ?? [];
          const wallOverlap = occupants.length === 2 && occupants.some(piece => piece.kind === "entity" && piece.noun === "WALL");
          return (
            <div className={styles.cell} key={key} data-cell={key} data-wall-overlap={wallOverlap || undefined} aria-hidden="true">
              {occupants.map(piece => piece.kind === "word" ? (
                <span className={styles.word} key={piece.id} data-piece={piece.id} data-long={en && piece.token.length > 6 || undefined}
                  data-operator={piece.token === "IS"}>
                  <svg viewBox="0 0 100 22" preserveAspectRatio="none" aria-hidden="true">
                    <path className={styles.paperEdge} d={paperCut} transform="translate(0 1.15)" />
                    <path className={styles.paperFace} d={paperCut} vectorEffect="non-scaling-stroke" />
                  </svg>
                  <span>{wordLabel(locale, piece.token)}</span>
                </span>
              ) : (
                <span className={styles.object} key={piece.id} data-piece={piece.id} data-noun={piece.noun}
                  data-blocked={world.attributes[piece.noun].has("BLOCK")} />
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function RuleBreakerVisualStudy({ locale }: { locale: Locale }) {
  const en = locale === "en";
  const t = (zh: string, english: string) => en ? english : zh;
  const initial = resolveWorld(case001.pieces);
  const released = advance(initial, "down", "left");
  const studies = [
    {
      id: "initial", number: "01", title: t("初始状态", "At the start"), world: initial,
      note: t("三张词卡连成一句。墙是实心纸片，不能进入。", "Three cards form a sentence. Solid paper walls stop entry.")
    },
    {
      id: "released", number: "02", title: t("规则失效", "Rule broken"), world: released,
      note: t("阻挡词卡离开原句。五面墙仍在原处，只是不再阻挡。",
        "BLOCK leaves the sentence. All five walls stay in place, but no longer stop entry.")
    },
    {
      id: "overlap", number: "03", title: t("同格状态", "Sharing a square"), world: advance(released, "left", "up"),
      note: t("微点和阻挡词卡分别与墙同格；每个格子里都能看到两件分开的物体。",
        "MOTE and the BLOCK card each share a square with a wall. Each piece keeps its own outline.")
    }
  ];

  return (
    <StudioShell locale={locale}>
      <article className={styles.study} lang={locale}>
        <div className={styles.folio}>
          <header className={styles.intro}>
            <div className={styles.mast}>
              <span>CASE 001 / {t("棋盘视觉原型", "Board study")}</span>
              <Link href="/preview/rule-breaker" prefetch={false}>{t("返回试玩", "Back to playable preview")}</Link>
            </div>
            <h1>{t("那堵不算墙的墙", "The Wall That Wasn’t")}</h1>
            <p>{t("同一张棋盘的三种状态。此页只用于静态视觉对照。",
              "Three states of the same board, shown as stills for visual review.")}</p>
          </header>
          <nav className={styles.index} aria-label={t("棋盘状态", "Board states")}>
            {studies.map(study => (
              <a key={study.id} href={`#${study.id}`}><span>{study.number}</span> {study.title}</a>
            ))}
          </nav>

          <div style={{ "--columns": width } as CSSProperties}>
            {studies.map(({ id, number, title, world, note }) => {
              const blocking = world.attributes.WALL.has("BLOCK");
              const walls = world.pieces.filter(piece => piece.kind === "entity" && piece.noun === "WALL").length;
              const sentence = (["WALL", "IS", "BLOCK"] as const).map(word => wordLabel(locale, word)).join(" ");
              return (
                <section className={styles.plate} id={id} key={id} aria-labelledby={`${id}-title`} data-study-state={id}>
                  <div className={styles.plateHead}>
                    <h2 id={`${id}-title`}><span>{number}</span> {title}</h2>
                    <span className={styles.dimensions}>{width} × {height}</span>
                  </div>
                  <figure className={styles.print}>
                    <StudyBoard world={world} locale={locale} captionId={`${id}-note`} />
                    <figcaption className={styles.observation} id={`${id}-note`}>
                      <div>
                        <strong>{sentence}</strong>
                        <span className={styles.ruleState} data-active={blocking}>
                          {blocking ? t("有效", "Active") : t("已失效", "Inactive")}
                        </span>
                        <span>{blocking
                          ? t(`${walls} 面墙阻挡进入`, `${walls} walls block entry`)
                          : t(`${walls} 面墙可穿过`, `${walls} walls now passable`)}</span>
                      </div>
                      <p>{note}</p>
                    </figcaption>
                  </figure>
                </section>
              );
            })}
          </div>
        </div>
      </article>
    </StudioShell>
  );
}
