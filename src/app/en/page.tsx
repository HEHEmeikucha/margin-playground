import localFont from "next/font/local";
import Image from "next/image";
import Link from "@/components/print-link";
import { ExperimentPoster } from "@/components/home/experiment-poster";
import { HomeColophon } from "@/components/home/home-chrome";
import { Burst, PrintArrow } from "@/components/home/home-marks";
import { SurpriseButton } from "@/components/surprise-button";
import { SiteHeader } from "@/components/site-header";
import styles from "@/components/home/home.module.css";
import { ideas } from "@/data/ideas";
import { getExperimentHref, getLabExperiments, getPublishedExperiments } from "@/lib/experiments";
import { issue } from "@/lib/site-navigation";
import { editionMetadata, localizedPath } from "@/lib/locale";

const bricolage = localFont({
  src: "../fonts/bricolage-grotesque.woff2",
  variable: "--font-bricolage",
  weight: "800",
  declarations: [{ prop: "font-stretch", value: "75% 100%" }],
  display: "swap"
});
const space = localFont({
  src: "../fonts/space-grotesk.woff2",
  variable: "--font-space",
  weight: "400 700",
  display: "swap"
});

export const metadata = editionMetadata("en", "/", "MARGIN — The Colorful Side of Ideas",
  "A playful corner for strange experiments, little games and unfinished ideas.", true);

const issueSelection = ["museum-of-almost", "word-playground"];

function StudioNotes() {
  return (
    <section className={styles.notebook} id="notes" aria-labelledby="notes-title">
      <div className={`${styles.shell} ${styles.notesInner}`}>
        <div className={`${styles.sectionMeta} ${styles.mono}`}>
          <span>03 / Open notebook</span><span>Not for final print <b aria-hidden="true">✳</b></span>
        </div>
        <div className={styles.notesHeading}>
          <h2 id="notes-title">Notes in <span>the margins<span className={styles.stop}>.</span></span></h2>
          <span className={styles.notesMarginalia} aria-hidden="true">
            leave a mark.
            <svg viewBox="0 0 91 33" focusable="false">
              <path d="M87 4C73 20 56 29 13 23m9-9-13 8 14 7" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </div>
        <div className={styles.notesGrid}>
          <article className={styles.studio}>
            <p className={`${styles.mono} ${styles.studioMeta}`}><span>Studio note / 01</span><span aria-hidden="true">+</span></p>
            <h3>A room for four unfinished moments.</h3>
            <p>A clock, a letter, a bottle, and a stone. In the Museum, each ordinary object holds a story about something that almost happened.</p>
            <Link className={styles.lineLink} href="/lab">From the Lab <PrintArrow /></Link>
          </article>
          <section className={styles.desk} aria-labelledby="desk-title">
            <div className={`${styles.mono} ${styles.deskTitle}`}><span>From the Idea Desk</span><span aria-hidden="true">M/002</span></div>
            <h3 id="desk-title">A few ideas lying around.</h3>
            <ol role="list">
              {ideas.slice(0, 2).map((idea) => (
                <li key={idea.id}>
                  <span className={`${styles.mono} ${styles.number}`}>{idea.id.replace("idea-", "")}</span>
                  <div><h4>{idea.title}</h4><p className={styles.mono}>{idea.category}</p></div>
                </li>
              ))}
            </ol>
            <Link className={styles.lineLink} href="/ideas">Read the Idea Desk <PrintArrow /></Link>
          </section>
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  const published = getPublishedExperiments("en");
  const collection = [...published, ...getLabExperiments("en")];
  const museum = collection.find(({ slug }) => slug === "museum-of-almost");
  const selected = [
    ...issueSelection.flatMap((slug) => collection.filter((experiment) => experiment.slug === slug)),
    ...published.filter(experiment => experiment.featured && !issueSelection.includes(experiment.slug))
  ];
  const hasPublished = published.length > 0;
  const hasSelection = selected.length > 0;

  return (
    <div className={`${styles.page} ${bricolage.variable} ${space.variable}`}>
      <SiteHeader />
      <main id="main-content" tabIndex={-1}>
        <section className={`${styles.shell} ${styles.cover}`} aria-labelledby="cover-title">
          <div className={`${styles.coverMeta} ${styles.mono}`}>
            <span className={styles.edition}><span aria-hidden="true" />{issue.volume} <b>/</b> {issue.year}</span>
            <span>The colorful side of ideas</span>
          </div>
          <div className={styles.coverGrid}>
            <div className={styles.coverType}>
              <div className={styles.coverTitleGroup} data-print-heading>
                <p className={`${styles.mono} ${styles.coverKicker}`}>MARGIN <b>/</b> Independent digital playground</p>
                <h1 id="cover-title">
                  <span>IDEAS DON’T</span>{" "}
                  <span>STAY INSIDE</span>{" "}
                  <span className={styles.wordColor}>THE LINES.<span className={styles.wordEcho} aria-hidden="true">THE LINES.</span></span>
                </h1>
              </div>
              <div className={styles.coverActions}>
                <p>A playful corner for strange experiments, little games and unfinished ideas.</p>
                <div className={styles.actions}>
                  <Link className={`${styles.button} ${styles.buttonLime}`} href={hasPublished ? "/play" : "/lab"}>
                    {hasPublished ? "Explore the Playground" : "Explore the Lab"} <PrintArrow />
                  </Link>
                  {hasSelection && <a className={styles.lineLink} href="#experiments">See the experiments <PrintArrow direction="down" /></a>}
                </div>
                {published.length > 1 && <SurpriseButton publishedHrefs={published.map(experiment => localizedPath("en", getExperimentHref(experiment)))} />}
              </div>
            </div>
            <figure className={styles.coverPrint}>
              <Image className={styles.coverArt} src="/images/margin-v3/ink-bloom.svg" width={694} height={610} alt="" fetchPriority="high" loading="eager" />
              <figcaption className={styles.mono}><span>M/001 <b>/</b> Ink Bloom</span><span>Plate A <span aria-hidden="true">&nbsp;✳</span></span></figcaption>
            </figure>
          </div>
          <div className={styles.coverDeck}>
            <div className={styles.deckPhrase}>
              <Burst className={styles.aster} />
              <p>A little chaos,<br />a lot of imagination.</p>
            </div>
            <div className={styles.deckCopy}>
              <p>An independent digital creative space for small games, strange experiments, and ideas that need a little room to play.</p>
              {museum && (
                <Link className={styles.lineLink} href={getExperimentHref(museum)} prefetch={false}>
                  {museum.status === "published" ? "Explore the Museum" : "Preview the Museum"} <PrintArrow />
                </Link>
              )}
            </div>
          </div>
        </section>

        <div className={styles.ticker}>
          <div className={`${styles.shell} ${styles.tickerInner}`}>
            <span className={`${styles.mono} ${styles.tickerNum}`}>01 / A little space for big ideas</span>
            <span className={styles.tickerPhrase}>A SPACE FOR UNFINISHED IDEAS.</span>
            {hasSelection && <a className={styles.mono} href="#experiments">The collection <PrintArrow direction="down" /></a>}
          </div>
        </div>

        {hasSelection && (
          <section className={`${styles.shell} ${styles.collection}`} id="experiments" aria-labelledby="experiments-title" tabIndex={-1}>
            <div className={`${styles.sectionMeta} ${styles.mono}`}><span>02 / On view</span><span>The collection</span></div>
            <div className={styles.sectionHead}>
              <h2 id="experiments-title">Things we’ve <span>been making<span className={styles.stop}>.</span></span></h2>
              <Link className={styles.lineLink} href="/lab">Visit the Lab <PrintArrow /></Link>
            </div>
            <div className={styles.collectionGrid}>
              {selected.map((experiment, index) => (
                <ExperimentPoster key={experiment.slug} experiment={experiment} secondary={index % 2 === 1} />
              ))}
            </div>
          </section>
        )}

        <StudioNotes />
      </main>
      <HomeColophon />
    </div>
  );
}
