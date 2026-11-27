import Image from "next/image";
import Link from "./print-link";
import { getExperimentStatusLabel, type Experiment } from "@/data/experiments";
import { getExperimentHref, getExperimentIndexId } from "@/lib/experiments";
import { memoryMatchSlug } from "@/experiments/memory-match/game";
import { logicGridSlug } from "@/experiments/logic-grid/case-001";
import { testConfig } from "@/experiments/seven-sins/config";
import { archiveSlug } from "@/experiments/the-archive/case-001";
import { shadowTheatreSlug } from "@/experiments/shadow-theatre/state";
import { ruleBreakerSlug } from "@/experiments/rule-breaker/case-001";
import type { Locale } from "@/lib/locale";
import { Burst, PrintArrow } from "./home/home-marks";
import styles from "./studio/studio.module.css";
import editorial from "./studio/editorial.module.css";

const posterTones: Record<Experiment["cover"], string> = {
  blue: editorial.toneBlue,
  coral: editorial.toneCoral,
  ink: editorial.toneInk,
  lavender: editorial.toneLavender,
  sage: editorial.toneSage,
  yellow: ""
};

const illustratedPlates = new Map([
  ["museum-of-almost", { name: "museum", width: 692, height: 424, tone: editorial.museumPlate }],
  ["word-playground", { name: "words", width: 529, height: 364, tone: editorial.toneLavender }],
  [testConfig.slug, { name: "seven-sins", width: 720, height: 560, tone: editorial.toneLavender }],
  [memoryMatchSlug, { name: "memory-match", width: 720, height: 520, tone: editorial.toneLavender }],
  [archiveSlug, { name: "the-archive", width: 720, height: 520, tone: editorial.toneLavender }],
  ["2048", { name: "2048", width: 720, height: 496, tone: editorial.tonePaper }],
  [logicGridSlug, { name: "logic-grid", width: 720, height: 496, tone: editorial.tonePaper }],
  [shadowTheatreSlug, { name: "shadow-theatre", width: 720, height: 496, tone: editorial.tonePaper }],
  [ruleBreakerSlug, { name: "rule-breaker", width: 720, height: 496, tone: editorial.tonePaper }]
]);

export function ArchivePlate({ experiment }: { experiment: Experiment }) {
  const illustrated = illustratedPlates.get(experiment.slug);
  if (illustrated) {
    return (
      <div aria-hidden="true" className={`${editorial.plate} ${illustrated.tone}`}>
        <Image src={`/images/margin-v3/${illustrated.name}.svg`} width={illustrated.width} height={illustrated.height} alt="" />
      </div>
    );
  }
  return (
    <div aria-hidden="true" className={`${editorial.plate} ${editorial.typePlate} ${posterTones[experiment.cover]}`}>
      <Burst />
      <span className={editorial.plateTitle}>{experiment.coverWord}</span>
    </div>
  );
}

export function ExperimentCard({ experiment, locale }: { experiment: Experiment; locale: Locale }) {
  const id = getExperimentIndexId(experiment);
  return (
    <article>
      <Link id={id} href={getExperimentHref(experiment)} className={editorial.cardLink} aria-labelledby={`${id}-title`} aria-describedby={`${id}-meta ${id}-description`}>
        <div id={`${id}-meta`} className={`${styles.meta} ${editorial.cardMeta}`}>
          <span>{experiment.categoryLabel}</span>
          <span className={styles.status}>{getExperimentStatusLabel(experiment.status, locale)}</span>
        </div>
        <ArchivePlate experiment={experiment} />
        <div className={editorial.cardCaption}>
          <div lang={experiment.language}>
            <h3 id={`${id}-title`}>{experiment.title}</h3>
            <p id={`${id}-description`}>{experiment.subtitle}</p>
          </div>
          <span className={editorial.arrowTile}><PrintArrow /></span>
        </div>
      </Link>
    </article>
  );
}
