import type { Metadata } from "next";
import { ArrowUpRight, Lightbulb } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { ideas } from "@/data/ideas";

export const metadata: Metadata = {
  title: "Idea Desk",
  description: "A public wall of small ideas, curious questions, and future experiments."
};

export default function IdeasPage() {
  return (
    <div className="page-shell inner-page container">
      <Reveal className="page-intro">
        <p className="eyebrow"><span className="eyebrow-dot" /> THE PUBLIC IDEA DESK</p>
        <h1>A place for<br /><em>what if.</em></h1>
        <p>
          A public collection of thoughts, sketches, and possible experiments.
          Some may become real projects. Others can stay wonderfully unfinished.
        </p>
      </Reveal>

      <div className="ideas-wall-heading">
        <div>
          <p className="eyebrow">OPEN NOTEBOOK</p>
          <h2>Ideas in the margins.</h2>
        </div>
        <span>{String(ideas.length).padStart(2, "0")} NOTES</span>
      </div>

      <div className="ideas-grid">
        {ideas.map((idea, index) => (
          <Reveal key={idea.id} delay={(index % 3) * 0.06}>
            <article className={`idea-card idea-card-${idea.tone}`}>
              <div className="idea-card-top">
                <span>NOTE / {String(index + 1).padStart(3, "0")}</span>
                <Lightbulb size={17} />
              </div>
              <h3>{idea.title}</h3>
              <p>{idea.description}</p>
              <div className="idea-card-bottom">
                <span>{idea.category}</span>
                <span>{idea.state}</span>
              </div>
            </article>
          </Reveal>
        ))}
      </div>

      <div className="ideas-footnote">
        <p>
          This is a curated public idea wall in Phase 1. Ideas are currently
          added through the project files; a publishing workflow can be added later.
        </p>
        <span>KEEP THINKING <ArrowUpRight size={15} /></span>
      </div>
    </div>
  );
}
