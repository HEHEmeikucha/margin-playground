import { Clock, Crown, Eye, Flame, Flower2, HandHeart, Hourglass, KeyRound, Lamp, Link2, Scale, Spool, Sprout, Wine, type LucideIcon } from "lucide-react";
import { pairBand, pairThresholds, sinIds, virtueIds, type DimensionId, type QuizResult, type Scores } from "@/experiments/seven-sins/model";
import { makeQuizEdition } from "@/experiments/seven-sins/presentation";
import { useEdition } from "../../edition";
import { PrintNotice, Register } from "../../studio/studio-ui";
import studio from "../../studio/studio.module.css";
import styles from "./seven-sins.module.css";
import { ShareResult } from "./share-result";

const emblems: Record<DimensionId, LucideIcon> = {
  P: Crown, E: Eye, W: Flame, SL: Clock, GR: KeyRound, GL: Wine, LU: Flower2,
  H: Sprout, K: Lamp, PA: Hourglass, D: Spool, GE: HandHeart, TE: Scale, CH: Link2
};

function useReportCopy() {
  const locale = useEdition();
  return { ...makeQuizEdition(locale), text: (zh: string, en: string) => locale === "en" ? en : zh };
}

function Spectrum({ side, scores }: { side: "sin" | "virtue"; scores: Scores }) {
  const { traits, sides, text } = useReportCopy();
  const ids = side === "sin" ? sinIds : virtueIds;
  const title = sides[side];
  function point(index: number, distance: number): [number, number] {
    const angle = (index / ids.length) * 2 * Math.PI - Math.PI / 2;
    return [160 + Math.cos(angle) * distance, 126 + Math.sin(angle) * distance];
  }
  const polygon = (distance: (id: DimensionId) => number) => ids.map((id, index) => point(index, distance(id)).join(",")).join(" ");
  return (
    <figure className={`${styles.chart} ${styles[side]}`}>
      <figcaption><h3><strong>{title}</strong> <span className={studio.meta}>{side === "sin" ? "01 / SEVEN SINS" : "02 / SEVEN VIRTUES"}</span></h3></figcaption>
      <svg viewBox="0 0 320 250" aria-hidden="true" focusable="false">
        {[23, 46, 69, 92].map(radius => <polygon key={radius} className={styles.gridLine} points={polygon(() => radius)} />)}
        {ids.map((id, index) => {
          const [x, y] = point(index, 92);
          return <line key={id} className={styles.gridLine} x1="160" y1="126" x2={x} y2={y} />;
        })}
        <polygon className={styles.shape} points={polygon(id => scores[id] * .92)} />
        {ids.map((id, index) => {
          const [x, y] = point(index, scores[id] * .92);
          const [labelX, labelY] = point(index, 113);
          return (
            <g key={id}>
              <circle className={styles.point} cx={x} cy={y} r="3" />
              <text x={labelX} y={labelY} textAnchor="middle" dominantBaseline="central">{traits[id].name}</text>
            </g>
          );
        })}
      </svg>
      <ul className={styles.scoreList} aria-label={text(`${title}各维度得分`, `${title} scores`)}>
        {ids.map(id => <li key={id}>
          <div className={styles.scoreLine}><span>{traits[id].name}</span><span>{scores[id]} / 100</span></div>
          <progress className={styles.progress} aria-label={traits[id].name} max={100} value={scores[id]} />
        </li>)}
      </ul>
    </figure>
  );
}

function PairPlot({ pair }: { pair: QuizResult["pairAnalysis"][number] }) {
  const { traits, text, points } = useReportCopy();
  const { sin, virtue, sinScore, virtueScore } = pair;
  const { low, high } = pairThresholds;
  const ranges = { low: [0, low], middle: [low, high], high: [high, 100] };
  const [x0, x1] = ranges[pairBand(sinScore)];
  const [y0, y1] = ranges[pairBand(virtueScore)];
  const x = (score: number) => 30 + score * 1.94;
  const y = (score: number) => 135 - score * 1.22;
  const ticks = [0, low, high, 100];
  return (
    <figure className={styles.pairPlot} data-quiz-pair-plot>
      <svg viewBox="0 0 244 160" aria-hidden="true" focusable="false">
        <rect className={styles.pairZone} x={x(x0)} y={y(y1)} width={x(x1) - x(x0)} height={y(y0) - y(y1)} />
        {[low, high].map(tick => (
          <g key={tick} className={styles.pairGuide}>
            <path d={`M${x(tick)} ${y(0)}V${y(100)} M${x(0)} ${y(tick)}H${x(100)}`} />
          </g>
        ))}
        <rect className={styles.pairFrame} x={x(0)} y={y(100)} width={x(100) - x(0)} height={y(0) - y(100)} />
        {ticks.map(tick => <text key={`x${tick}`} x={x(tick)} y="153" textAnchor="middle">{tick}</text>)}
        {ticks.map(tick => <text key={`y${tick}`} x="22" y={y(tick)} textAnchor="end" dominantBaseline="central">{tick}</text>)}
        <circle className={styles.pairDot} cx={x(sinScore)} cy={y(virtueScore)} r="5" />
      </svg>
      <figcaption className={`${studio.meta} ${styles.scoreLine}`}>
        <span>{text("横轴", "X axis")} · {traits[sin].name} <strong>{points(sinScore)}</strong></span>
        <span>{text("纵轴", "Y axis")} · {traits[virtue].name} <strong>{points(virtueScore)}</strong></span>
      </figcaption>
    </figure>
  );
}

export function LegacyQuizReport({ scores, onCover }: { scores: Scores; onCover: () => void }) {
  const { text } = useReportCopy();
  return (
    <section className={styles.report} aria-labelledby="sins-legacy">
      <h2 id="sins-legacy" data-quiz-focus tabIndex={-1} className={studio.heading}>{text("V1 旧版分数", "Previous edition: V1 scores")}</h2>
      <PrintNotice title={text("仅供回看", "For reference only")}>{text("下方是按 V1 题目和公式计算的分数。两版不能直接比较；旧答案不用于生成 V2 的行为侧面或二维配对。",
        "These scores use the V1 questions and formula. The editions aren't directly comparable, and V1 answers don't generate V2 facets or pair plots.")}</PrintNotice>
      <div className={styles.chartGrid}><Spectrum side="sin" scores={scores} /><Spectrum side="virtue" scores={scores} /></div>
      <div className={styles.actions}><button className={`${studio.button} ${studio.quiet}`} type="button" onClick={onCover}>{text("返回封面", "Back to cover")}</button></div>
    </section>
  );
}

export function QuizReport({ result, onRestart, onCover, onClear }: {
  result: QuizResult;
  onRestart: () => void;
  onCover: () => void;
  onClear: () => void;
}) {
  const copy = useReportCopy();
  const { text, traits, points } = copy;
  const { archetype, scores, facetScores, pairAnalysis } = result;
  const { sin, virtue, S, V, rankedSins, rankedVirtues } = archetype;
  const { title, type, description, detail } = copy.archetype(result);
  const label = (id: DimensionId) => `${traits[id].name} ${points(scores[id])}`;
  const secondary = [rankedSins[1], rankedVirtues[1]];
  return (
    <div className={styles.report} data-quiz-report>
      <section className={`${styles.reportCover} ${styles.stamp}`} aria-labelledby="sins-result">
        <p className={`${studio.meta} ${styles.factLine}`}><Register /> MARGIN TEST LAB / 002 · V2 {text("人格档案", "PROFILE")}</p>
        <p>{copy.title}</p>
        <h2 className={studio.heading} id="sins-result" data-quiz-focus tabIndex={-1}>{title}</h2>
        <p className={studio.lede}>{description}</p>
        <p className={styles.factLine}>
          <span className={studio.status}>{type}</span>
          <span><strong>{text("宗罪侧最高：", "Highest sin: ")}</strong>{label(sin)}</span>
          <span><strong>{text("美德侧最高：", "Highest virtue: ")}</strong>{label(virtue)}</span>
        </p>
        <p className={studio.lede}>{detail}</p>
      </section>

      <section aria-labelledby="sins-spectrum">
        <p className={studio.meta}>01 / SPECTRUM</p>
        <h3 id="sins-spectrum" className={studio.heading}>{text("十四维光谱", "Fourteen-trait spectrum")}</h3>
        <p>{text("每项分数为 0–100，分别计算；两张图的形状没有好坏之分。", "Each score is calculated independently on a 0–100 scale. Neither chart has a good or bad shape.")}</p>
        <div className={styles.chartGrid}><Spectrum side="sin" scores={scores} /><Spectrum side="virtue" scores={scores} /></div>
      </section>

      <section aria-labelledby="sins-pairs">
        <p className={studio.meta}>02 / PAIR STUDIES</p>
        <h3 id="sins-pairs" className={studio.heading}>{text("七组二维配对", "Seven pairs, two axes")}</h3>
        <PrintNotice title={text("在同一张图上看两种行为", "Two behaviors on the same plot")}>
          {text(`横轴是宗罪，纵轴是美德。每点保留两项原始分数，不做减法。${pairThresholds.high} 分及以上为高，低于 ${pairThresholds.low} 分为低。有一项落在中段时就读作中间状态。这些区域是报告的阅读方式，不是心理类型。`,
            `The horizontal axis is the sin; the vertical axis is the virtue. Each point keeps both scores, without subtraction. High means ${pairThresholds.high} or greater, low means below ${pairThresholds.low}, and either score in between gives a middle-range reading. These zones help read the report; they aren't psychological types.`)}
        </PrintNotice>
        <div className={styles.pairGrid}>
          {pairAnalysis.map((pair, i) => {
            const { state, reading } = copy.pair(pair);
            return <article key={pair.sin} className={styles.pair}>
            <p className={studio.meta}>PAIR / 0{i + 1}</p>
            <h4><strong>{traits[pair.sin].name} × {traits[pair.virtue].name}</strong></h4>
            <PairPlot pair={pair} />
            <p><strong>{state}{text("。", ". ")}</strong>{reading}</p>
          </article>;
          })}
        </div>
      </section>

      <section className={styles.portrait} aria-labelledby="sins-portrait">
        <p className={studio.meta}>03 / PERSONAL PROFILE</p>
        <h3 id="sins-portrait" className={studio.heading}>{text("主要画像", "Main profile")}</h3>
        <dl>
          <div><dt>{text("核心组合", "Core combination")}</dt><dd>{title}</dd></div>
          <div><dt>{text("两侧排名第一", "Top score on each side")}</dt><dd>{label(sin)}{text("、", "; ")}{label(virtue)}{text("。", ". ")}{description}</dd></div>
          <div><dt>{text("次要观察", "Secondary observations")}</dt><dd>{secondary.map(id => `${label(id)}${text("（", " (")}${copy.scored(scores[id])}${text("）", ")")}`).join(text("、", "; "))}{text("。", ".")}</dd></div>
          <div><dt>{text("核心组合里的两组行为侧面", "Facets in your core combination")}</dt><dd>{copy.observeFacets(sin, facetScores[sin])} {copy.observeFacets(virtue, facetScores[virtue])}</dd></div>
          <div><dt>{text("整体分布", "Overall distribution")}</dt><dd>{text(`≥65 分：宗罪侧 ${S} 项，美德侧 ${V} 项。`, `Scores of 65 or higher: ${S} on the sin side and ${V} on the virtue side. `)}{detail}</dd></div>
        </dl>
      </section>

      <section aria-labelledby="sins-dimensions">
        <p className={studio.meta}>04 / DIMENSION NOTES</p>
        <h3 id="sins-dimensions" className={studio.heading}>{text("逐项阅读", "Read each trait")}</h3>
        <p>{text("展开任意维度，查看两项行为侧面及反思问题。每个侧面只有两题，适合用来回看情境，不代表独立、可靠的心理测量结果。",
          "Open any trait for its two facets and a question for reflection. Each facet is based on only two items, so treat it as a starting point for reflection, not a reliable standalone psychological measure.")}</p>
        <div className={styles.dimensionList}>
          {([...sinIds, ...virtueIds]).map(id => {
            const score = scores[id];
            const def = copy.traitNotes(id, score);
            const Emblem = emblems[id];
            const facets = copy.facets(id, facetScores[id]);
            return <details key={id} className={styles.dimension}>
              <summary><Emblem width={19} height={19} aria-hidden="true" /><strong>{def.name}</strong><span className={studio.meta}>{text("总分", "Score")} {score} · {copy.scored(score)}</span></summary>
              <dl className={styles.facets} aria-label={text(`${def.name}的行为侧面`, `Facets of ${def.name}`)}>
                {facets.map(facet => <div key={facet.id} data-quiz-facet>
                  <dt className={styles.scoreLine}><span>{facet.name}</span><span className={studio.meta}>{facet.score} / 100</span></dt>
                  <dd>{facet.cue}</dd>
                </div>)}
              </dl>
              <p>{copy.observeFacets(id, facetScores[id])}</p>
              <dl>
                <div><dt>{text("这个维度看什么？", "What does this trait look at?")}</dt><dd>{def.description}</dd></div>
                <div><dt>{text("可能的积极表现", "A possible strength")}</dt><dd>{def.positive}</dd></div>
                <div><dt>{text("可能的盲区", "A possible blind spot")}</dt><dd>{def.caution}</dd></div>
                <div><dt>{text("日常观察", "What to notice")}</dt><dd>{def.daily}</dd></div>
                <div><dt>{text("留一个问题", "A question to keep")}</dt><dd>{def.reflectionPrompt}</dd></div>
              </dl>
            </details>;
          })}
        </div>
      </section>

      <section aria-labelledby="sins-note">
        <p className={studio.meta}>05 / COLOPHON</p>
        <h3 id="sins-note" className={studio.heading}>{text("写在页边", "A note in the margin")}</h3>
        <p className={studio.lede}>{copy.closing(result)}</p>
        <PrintNotice title={text("请把它留作一份观察", "Keep this as an observation")}>{copy.disclaimer}</PrintNotice>
      </section>

      <ShareResult result={result} onRestart={onRestart} onCover={onCover} onClear={onClear} />
    </div>
  );
}
