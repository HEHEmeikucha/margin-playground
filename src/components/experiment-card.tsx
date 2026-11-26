import Image from "next/image";
import Link from "./print-link";
import { getExperimentStatusLabel, type Experiment } from "@/data/experiments";
import { getExperimentHref, getExperimentIndexId } from "@/lib/experiments";
import { testConfig } from "@/experiments/seven-sins/config";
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

export function ArchivePlate({ experiment }: { experiment: Experiment }) {
  const museum = experiment.slug === "museum-of-almost";
  const words = experiment.slug === "word-playground";
  if (experiment.slug === testConfig.slug) {
    return (
      <div aria-hidden="true" className={`${editorial.plate} ${editorial.toneLavender}`}>
        <Image src="/images/margin-v3/seven-sins.svg" width={720} height={560} alt="" />
      </div>
    );
  }
  return (
    <div aria-hidden="true" className={`${editorial.plate} ${museum ? editorial.museumPlate : words ? editorial.wordsPlate : `${editorial.typePlate} ${posterTones[experiment.cover]}`}`}>
      {museum ? <Image src="/images/margin-v3/museum.svg" width={692} height={424} alt="" /> :
        words ? <Image src="/images/margin-v3/words.svg" width={529} height={364} alt="" /> : <Burst />}
      <span className={editorial.plateTitle}>{experiment.language === "zh-CN" ? experiment.coverWord
        : museum ? "THINGS\nTHAT ALMOST\nHAPPENED." : words ? "WORD\nPLAY." : experiment.coverWord}</span>
      {!museum && !words && <span className={styles.meta}>MARGIN EXPERIMENT SERIES</span>}
    </div>
  );
}

export function ExperimentCard({ experiment, locale }: { experiment: Experiment; locale: Locale }) {
  const id = getExperimentIndexId(experiment);
  return (
    <article>
      <Link id={id} href={getExperimentHref(experiment)} className={editorial.cardLink} aria-labelledby={`${id}-title`} aria-describedby={`${id}-meta ${id}-description`}>
        <div id={`${id}-meta`} className={`${styles.meta} ${editorial.cardMeta}`}>
          <span>EXP.{experiment.number} / {experiment.categoryLabel}</span>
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
