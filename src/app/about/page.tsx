import type { Metadata } from "next";
import { Reveal } from "@/components/reveal";

export const metadata: Metadata = {
  title: "About",
  description: "A note about MARGIN."
};

export default function AboutPage() {
  return (
    <div className="page-shell inner-page container about-page">
      <Reveal className="page-intro">
        <p className="eyebrow"><span className="eyebrow-dot" /> A NOTE ABOUT THIS PLACE</p>
        <h1>Made out of<br /><em>curiosity.</em></h1>
        <p>
          MARGIN is an independent playground for small games, visual
          experiments, AI toys, and ideas that are too interesting to leave
          sitting in a notebook.
        </p>
      </Reveal>
      <div className="about-manifesto">
        <span>THE MARGIN MANIFESTO / 001</span>
        <h2>
          Make small things.
          <br />
          Make strange things.
          <br />
          <em>Make things just because.</em>
        </h2>
      </div>
    </div>
  );
}
