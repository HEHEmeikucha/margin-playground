import Link from "./print-link";
import { ArrowLeft } from "lucide-react";
import { getExperimentStatusLabel, type Experiment } from "@/data/experiments";
import { getExperimentIndexId } from "@/lib/experiments";
import type { Locale } from "@/lib/locale";
import { getExperimentComponent } from "@/experiments/registry";
import { ArchivePlate } from "./experiment-card";
import { PrintNotice, StudioPage } from "./studio/studio-ui";
import styles from "./studio/studio.module.css";

export function ExperimentDetail({ experiment, locale }: { experiment: Experiment; locale: Locale }) {
  const isPublished = experiment.status === "published";
  const ExperimentView = getExperimentComponent(experiment.slug);

  return (
    <StudioPage>
      <div className={styles.detailMast}>
        <Link className={styles.link} href={`${isPublished ? "/play" : "/lab"}#${getExperimentIndexId(experiment)}`}>
          <ArrowLeft size={16} aria-hidden="true" /> {locale === "zh-CN"
            ? `返回${isPublished ? "游乐场" : "实验室"}`
            : `Back to ${isPublished ? "playground" : "the lab"}`}
        </Link>
        <header data-print-heading lang={experiment.language}>
          <p className={`${styles.meta} ${styles.detailMeta}`}>
            <span>EXP.{experiment.number} / {experiment.categoryLabel}</span>
            <span className={styles.status}>{getExperimentStatusLabel(experiment.status, locale)}</span>
          </p>
          <h1 className={styles.detailTitle}>{experiment.title}<span>.</span></h1>
          {!ExperimentView && <p className={styles.lede}><em className={styles.accent}>{experiment.subtitle}</em></p>}
          <p className={styles.lede}>{experiment.description}</p>
        </header>
      </div>

      {ExperimentView ? <ExperimentView /> : (
        <div className={styles.detailGrid}>
          <ArchivePlate experiment={experiment} />
          <PrintNotice title={locale === "en" ? "This experiment is taking shape." : "这个实验还在成形。"}>
            {locale === "en" ? "A playable version isn't available yet." : "暂时还没有可体验的版本。"}
          </PrintNotice>
        </div>
      )}
    </StudioPage>
  );
}