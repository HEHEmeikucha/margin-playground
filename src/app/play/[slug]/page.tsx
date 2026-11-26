import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, FlaskConical } from "lucide-react";
import { experiments } from "@/data/experiments";

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return experiments.map((experiment) => ({ slug: experiment.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const experiment = experiments.find((item) => item.slug === slug);

  return {
    title: experiment?.title ?? "Experiment",
    description: experiment?.description
  };
}

export default async function ExperimentDetailPage({ params }: Props) {
  const { slug } = await params;
  const experiment = experiments.find((item) => item.slug === slug);

  if (!experiment) notFound();

  return (
    <div className="page-shell inner-page container">
      <Link className="back-link" href="/play">
        <ArrowLeft size={15} /> Back to playground
      </Link>

      <div className="detail-layout">
        <div className={`detail-cover cover-${experiment.cover}`}>
          <span className="detail-cover-index">{experiment.number} / {experiment.categoryLabel}</span>
          <span className="detail-cover-word">{experiment.coverWord}</span>
          <span className="detail-cover-bottom">MARGIN EXPERIMENT SERIES</span>
          <span className="cover-orbit" />
        </div>

        <div className="detail-copy">
          <p className="eyebrow">
            {experiment.categoryLabel} <span className="eyebrow-divider">/</span> {experiment.statusLabel}
          </p>
          <h1>{experiment.title}<em>.</em></h1>
          <p className="detail-subtitle">{experiment.subtitle}</p>
          <p className="detail-description">{experiment.description}</p>

          <div className="prototype-notice">
            <FlaskConical size={19} />
            <div>
              <strong>This experiment is taking shape.</strong>
              <p>
                This is the Phase 1 project page. Its interactive experience
                will be built and connected in the next development phase.
              </p>
            </div>
          </div>

          <Link className="button button-primary" href="/lab">
            See what is in the lab <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
}
