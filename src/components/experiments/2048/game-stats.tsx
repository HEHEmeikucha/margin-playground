import studio from "../../studio/studio.module.css";
import styles from "./game.module.css";

type Props = { en: boolean; score: number; maxTile: number | null; scoreGain: number; revision: number };

export function GameStats({ en, score, maxTile, scoreGain, revision }: Props) {
  const format = new Intl.NumberFormat(en ? "en" : "zh-CN");

  return (
    <dl className={styles.stats}>
      <div>
        <dt className={studio.meta}>{en ? "Current score" : "当前分数"}</dt>
        <dd>
          <span aria-live="polite" aria-atomic="true">
            <span className="sr-only">{en ? "Score: " : "当前分数："}</span>{format.format(score)}
          </span>
          {scoreGain > 0 && <span key={revision} className={styles.scoreGain} aria-hidden="true">+{format.format(scoreGain)}</span>}
        </dd>
      </div>
      <div>
        <dt className={studio.meta}>{en ? "Largest tile" : "本局最大数字"}</dt>
        <dd>{maxTile === null ? "—" : format.format(maxTile)}</dd>
      </div>
    </dl>
  );
}
