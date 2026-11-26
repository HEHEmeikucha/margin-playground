import type { Metadata } from "next";
import { FlaskConical } from "lucide-react";
import { ExperimentCard } from "@/components/experiment-card";
import { Reveal } from "@/components/reveal";
import { experiments } from "@/data/experiments";

export const metadata: Metadata = {
  title: "The Lab",
  description: "Prototypes, works in progress, and experiments in motion."
};

export default function LabPage() {
  const worksInProgress = experiments.filter((item) => item.status !== "published");

  return (
    <div className="page-shell inner-page container">
      <Reveal className="page-intro">
        <p className="eyebrow"><span className="eyebrow-dot" /> BEHIND THE EXPERIMENTS</p>
        <h1>Welcome to<br /><em>the lab.</em></h1>
        <p>
          Not every idea arrives fully formed. This is a peek at the prototypes,
          experiments, and strange little things currently being made.
        </p>
      </Reveal>

      <div className="lab-status-banner">
        <FlaskConical size={20} />
        <div>
          <strong>Work in progress is still progress.</strong>
          <p>Some things are being tested. Some are only a sketch. That is the fun part.</p>
        </div>
      </div>

      <div className="experiment-grid experiment-grid-wide">
        {worksInProgress.map((experiment, index) => (
          <Reveal key={experiment.slug} delay={(index % 3) * 0.06}>
            <ExperimentCard experiment={experiment} />
          </Reveal>
        ))}
      </div>
    </div>
  );
}
