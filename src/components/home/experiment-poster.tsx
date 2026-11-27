import Image from "next/image";
import Link from "../print-link";
import type { Experiment } from "@/data/experiments";
import { getExperimentHref } from "@/lib/experiments";
import { testConfig } from "@/experiments/seven-sins/config";
import { PrintArrow } from "./home-marks";
import styles from "./home.module.css";

function PosterArtwork({ slug, title }: Pick<Experiment, "slug" | "title">) {
  if (slug === testConfig.slug) {
    return (
      <div className={`${styles.workArt} ${styles.quizArt}`} aria-hidden="true">
        <Image src="/images/margin-v3/seven-sins.svg" width={720} height={560} alt="" />
      </div>
    );
  }

  return <div className={`${styles.workArt} ${styles.typeArt}`} aria-hidden="true">{title}</div>;
}

export function ExperimentPoster({ experiment, secondary }: { experiment: Experiment; secondary: boolean }) {
  const titleId = `poster-${experiment.slug}`;
  const metaId = `${titleId}-meta`;
  const descriptionId = `${titleId}-description`;

  return (
    <article className={secondary ? `${styles.work} ${styles.workSmall}` : styles.work}>
      <Link className={styles.workLink} href={getExperimentHref(experiment)} aria-labelledby={titleId} aria-describedby={`${metaId} ${descriptionId}`} prefetch={false}>
        <div className={`${styles.workMeta} ${styles.mono}`} id={metaId}>
          <span>{experiment.categoryLabel}</span>
          <span className={styles.status}><span aria-hidden="true" />Published</span>
        </div>
        <PosterArtwork slug={experiment.slug} title={experiment.title} />
        <div className={styles.workInfo}>
          <div lang={experiment.language}>
            <h3 id={titleId}>{experiment.title}</h3>
            <p id={descriptionId}>{experiment.subtitle}</p>
          </div>
          <span className={`${styles.arrowTile} ${secondary ? styles.tileOrange : styles.tilePink}`}><PrintArrow /></span>
        </div>
      </Link>
    </article>
  );
}
