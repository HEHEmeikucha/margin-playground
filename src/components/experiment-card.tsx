import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Experiment } from "@/data/experiments";

export function ExperimentCard({ experiment }: { experiment: Experiment }) {
  return (
    <article className="experiment-card">
      <Link href={`/play/${experiment.slug}`} className="experiment-card-link">
        <div className={`experiment-cover cover-${experiment.cover}`}>
          <div className="cover-topline">
            <span>{experiment.number} / {experiment.categoryLabel}</span>
            <span>{experiment.statusLabel}</span>
          </div>
          <span className="cover-word">{experiment.coverWord}</span>
          <span className="cover-ornament" />
          <span className="cover-bottom">MARGIN EXPERIMENT SERIES</span>
        </div>
        <div className="experiment-card-copy">
          <div className="experiment-card-meta">
            <span>{experiment.categoryLabel}</span>
            <ArrowUpRight size={17} />
          </div>
          <h3>{experiment.title}</h3>
          <p>{experiment.subtitle}</p>
        </div>
      </Link>
    </article>
  );
}
