import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Experiment } from "@/data/experiments";
import { getExperimentHref } from "@/lib/experiments";

function Artwork({ slug, title }: Pick<Experiment, "slug" | "title">) {
  if (slug === "museum-of-almost") {
    return (
      <div className="experiment-art experiment-art-museum">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/museum-plate.webp" alt="Four objects on plinths in a dark gallery" width={1160} height={520} loading="lazy" />
      </div>
    );
  }

  if (slug === "word-playground") {
    return (
      <div className="experiment-art word-proof" aria-hidden="true">
        <div className="word-sheet">
          <div className="word-sheet-header"><span>Writing proof / 01</span><span>01:00</span></div>
          <div className="word-tokens"><span>echo</span><span>paper</span><span>orbit</span></div>
          <span className="word-sheet-note">Begin anywhere.</span>
        </div>
      </div>
    );
  }

  return <div className="experiment-art art-type" aria-hidden="true">{title}</div>;
}

export function ExperimentPlate({ experiment, lead }: { experiment: Experiment; lead: boolean }) {
  const published = experiment.status === "published";
  const titleId = `plate-title-${experiment.slug}`;
  const caption = experiment.slug === "museum-of-almost" ? "Fig. 01 / Gallery A"
    : experiment.slug === "word-playground" ? "Fig. 02 / Writing proof" : experiment.categoryLabel;

  return (
    <article className={`experiment-plate ${lead ? "experiment-plate-lead" : "experiment-plate-secondary"}`}>
      <div className="plate-meta">
        <span>EXP.{experiment.number}</span>
        <span className="plate-status">{published ? "Published" : "Prototype"}</span>
      </div>
      <Link className="experiment-plate-link" href={getExperimentHref(experiment)} aria-labelledby={titleId}>
        <figure>
          <Artwork slug={experiment.slug} title={experiment.title} />
          <figcaption>{caption}</figcaption>
        </figure>
        <h3 id={titleId}>{experiment.title}<ArrowUpRight size={21} aria-hidden="true" /></h3>
        <p>{experiment.subtitle}</p>
      </Link>
    </article>
  );
}
