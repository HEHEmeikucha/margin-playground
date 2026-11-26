import Link from "next/link";
import { ArrowRight, ArrowUpRight, Sparkles } from "lucide-react";
import { ExperimentCard } from "@/components/experiment-card";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import { SurpriseButton } from "@/components/surprise-button";
import { experiments } from "@/data/experiments";
import { ideas } from "@/data/ideas";

export default function HomePage() {
  const featuredExperiments = experiments.filter((item) => item.featured).slice(0, 3);
  const latestExperiments = experiments.slice(0, 3);
  const ideaPreview = ideas.slice(0, 2);

  return (
    <div className="page-shell">
      <section className="hero container">
        <Reveal className="hero-copy">
          <p className="eyebrow">
            <span className="eyebrow-dot" />
            INDEPENDENT PLAYGROUND <span className="eyebrow-divider">/</span> VOL. 001
          </p>
          <h1>
            Ideas deserve
            <br />
            <em>to be played.</em>
          </h1>
          <p className="hero-description">
            A little corner of the internet for tiny games, curious experiments,
            unexpected tools, and ideas that refuse to sit still.
          </p>
          <div className="hero-actions">
            <Link className="button button-primary" href="/play">
              Explore playground <ArrowUpRight size={16} />
            </Link>
            <SurpriseButton />
          </div>
          <div className="hero-footnote">
            <span>GAMES</span>
            <span>VISUAL EXPERIMENTS</span>
            <span>AI TOYS</span>
          </div>
        </Reveal>

        <Reveal className="hero-art-wrap" delay={0.12}>
          <div className="hero-art">
            <div className="hero-art-topline">
              <span>AN OPEN SPACE FOR CURIOSITY</span>
              <span>NO. 001</span>
            </div>
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="hero-sun" />
            <div className="hero-art-sticker">
              MAKE
              <br />
              SOMETHING
              <br />
              <i>ODD.</i>
            </div>
            <div className="hero-art-caption">
              <span>PLAY / TEST / REPEAT</span>
              <span>EST. 2026</span>
            </div>
            <span className="hero-art-star star-one">✳</span>
            <span className="hero-art-star star-two">✳</span>
          </div>
          <p className="art-caption">
            <span>FIG. 001</span>
            A playground is never really finished.
          </p>
        </Reveal>
      </section>

      <div className="ticker" aria-label="Games, experiments, and ideas">
        <div className="ticker-track">
          {Array.from({ length: 2 }).map((_, index) => (
            <span className="ticker-group" key={index}>
              GAMES <b>✳</b> EXPERIMENTS <b>✳</b> LITTLE IDEAS <b>✳</b> HAPPY ACCIDENTS <b>✳</b>
            </span>
          ))}
        </div>
      </div>

      <section className="section container">
        <SectionHeading
          index="01"
          eyebrow="PICK SOMETHING TO PLAY"
          title="Selected experiments"
          description="Small things to click, try, explore, and maybe get a little lost in."
          action={{ label: "All experiments", href: "/play" }}
        />
        <div className="experiment-grid">
          {featuredExperiments.map((experiment, index) => (
            <Reveal key={experiment.slug} delay={index * 0.08}>
              <ExperimentCard experiment={experiment} />
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mid-section container">
        <Reveal className="lab-panel">
          <div className="panel-topline">
            <span>02 / CURRENTLY MAKING</span>
            <span className="status-live"><i /> IN THE LAB</span>
          </div>
          <div className="lab-panel-content">
            <div>
              <p className="eyebrow">A WORK IN PROGRESS</p>
              <h2>Not everything<br />is ready. <em>Yet.</em></h2>
            </div>
            <div className="lab-panel-note">
              <p>
                The lab is where unfinished experiments live. Half-formed ideas,
                prototypes, and things that might become something.
              </p>
              <Link className="text-link" href="/lab">
                Step inside the lab <ArrowUpRight size={15} />
              </Link>
            </div>
          </div>
          <div className="lab-panel-bottom">
            <span>PROTOTYPES ARE PART OF THE PROCESS.</span>
            <span>↗</span>
          </div>
        </Reveal>

        <Reveal className="idea-panel" delay={0.1}>
          <div className="panel-topline">
            <span>03 / PUBLIC IDEA DESK</span>
            <Sparkles size={16} />
          </div>
          <p className="eyebrow">A COLLECTION OF WHAT-IFS</p>
          <h2>Some ideas are<br /><em>waiting to happen.</em></h2>
          <div className="idea-preview-list">
            {ideaPreview.map((idea, index) => (
              <div className="idea-preview-item" key={idea.id}>
                <span>0{index + 1}</span>
                <strong>{idea.title}</strong>
                <span>{idea.category}</span>
              </div>
            ))}
          </div>
          <Link className="text-link" href="/ideas">
            Wander through the ideas <ArrowUpRight size={15} />
          </Link>
        </Reveal>
      </section>

      <section className="section container latest-section">
        <SectionHeading
          index="04"
          eyebrow="FRESH FROM THE PLAYGROUND"
          title="Latest experiments"
          description="New curiosities are always finding their way in."
          action={{ label: "Visit the lab", href: "/lab" }}
        />
        <div className="latest-list">
          {latestExperiments.map((experiment, index) => (
            <Link
              className="latest-row"
              href={`/play/${experiment.slug}`}
              key={experiment.slug}
            >
              <span className="latest-number">0{index + 1}</span>
              <span className="latest-title">{experiment.title}</span>
              <span className="latest-category">{experiment.categoryLabel}</span>
              <span className="latest-status">{experiment.statusLabel}</span>
              <ArrowUpRight className="latest-arrow" size={18} />
            </Link>
          ))}
        </div>
      </section>

      <section className="closing-cta container">
        <div>
          <p className="eyebrow">ONE LAST THING</p>
          <h2>Curiosity looks<br /><em>good on you.</em></h2>
        </div>
        <Link className="button button-dark" href="/play">
          Find your next distraction <ArrowRight size={16} />
        </Link>
      </section>
    </div>
  );
}
