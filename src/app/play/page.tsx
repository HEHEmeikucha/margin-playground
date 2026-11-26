import type { Metadata } from "next";
import { ExperimentCard } from "@/components/experiment-card";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import { experiments } from "@/data/experiments";

export const metadata: Metadata = {
  title: "Playground",
  description: "Browse the games and experiments inside MARGIN."
};

export default function PlaygroundPage() {
  return (
    <div className="page-shell inner-page container">
      <Reveal className="page-intro">
        <p className="eyebrow"><span className="eyebrow-dot" /> THE PLAYGROUND / INDEX 001</p>
        <h1>Things to <em>play with.</em></h1>
        <p>
          A growing collection of small games, visual experiments, and playful
          tools. Pick one and see where it takes you.
        </p>
      </Reveal>

      <SectionHeading
        index="01"
        eyebrow="THE COLLECTION"
        title="All experiments"
        description={`${experiments.length} curiosities, prototypes, and ideas in the making.`}
      />
      <div className="experiment-grid experiment-grid-wide">
        {experiments.map((experiment, index) => (
          <Reveal key={experiment.slug} delay={(index % 3) * 0.06}>
            <ExperimentCard experiment={experiment} />
          </Reveal>
        ))}
      </div>
      <div className="page-endnote">
        <span>MORE EXPERIMENTS WILL APPEAR HERE.</span>
        <span>KEEP YOUR CURIOSITY OPEN ✳</span>
      </div>
    </div>
  );
}
