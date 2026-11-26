import { Burst, PrintArrow } from "@/components/home/home-marks";
import { StudioIntro, StudioPage } from "@/components/studio/studio-ui";
import styles from "@/components/studio/studio.module.css";
import editorial from "@/components/studio/editorial.module.css";
import { getIdeas } from "@/data/ideas";
import { editionMetadata, type Locale } from "@/lib/locale";

const noteTones = {
  paper: "",
  coral: editorial.noteCoral,
  blue: editorial.noteBlue,
  sage: editorial.noteSage,
  ink: editorial.noteInk,
  yellow: editorial.noteYellow
};

export const ideasMetadata = (locale: Locale) => locale === "en"
  ? editionMetadata(locale, "/ideas", "Idea Desk", "A public wall of small ideas, curious questions, and future experiments.")
  : editionMetadata(locale, "/ideas", "灵感便签", "一面开放的创意公告板，贴着 MARGIN 的好奇、随想和还没做完的实验。");

export function IdeasPage({ locale }: { locale: Locale }) {
  const en = locale === "en";
  const ideas = getIdeas(locale);
  return (
    <StudioPage>
      <div className={editorial.ideasIntro}>
        <StudioIntro label="THE PUBLIC IDEA DESK" title={en ? <>A place for<br /><em>what if.</em></> : <>先把点子<br /><em>贴在这儿。</em></>}
          graphic={<div className={editorial.collage}><span /><span /><Burst /></div>}>
          {en ? "A public collection of thoughts, sketches, and possible experiments. Some may become real projects. Others can stay wonderfully unfinished."
            : "想法、草图和还不知道能不能做成的实验，都可以先贴上来。有些会变成作品，有些留在便签上也很好。"}
        </StudioIntro>
      </div>

      <section className={editorial.board} aria-labelledby="notebook-heading">
        <header className={styles.sectionHead}>
          <div>
            <p className={styles.meta} lang="en">Open notebook</p>
            <h2 id="notebook-heading" className={styles.heading}>{en ? "Ideas in the margins." : "写在页边的那些想法。"}</h2>
          </div>
          <span className={styles.meta}>{String(ideas.length).padStart(2, "0")} {en ? "NOTES" : "张便签"}</span>
        </header>
        <div className={editorial.notes}>
          {ideas.map((idea, index) => (
            <article key={idea.id} className={`${editorial.note} ${noteTones[idea.tone]}`}>
              <div className={`${styles.meta} ${editorial.noteTop}`}>
                <span>NOTE / {String(index + 1).padStart(3, "0")}</span>
                <Burst />
              </div>
              <h3>{idea.title}</h3>
              <p>{idea.description}</p>
              <div className={`${styles.meta} ${editorial.noteBottom}`}>
                <span>{idea.category}</span>
                <span>{idea.state}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <div className={`${styles.endnote} ${styles.meta}`}>
        <p>
          {en ? "This is a curated public idea wall in Phase 1. Ideas are currently added through the project files; a publishing workflow can be added later."
            : "这面灵感墙由工作室整理，会不定期贴上新便签。"}
        </p>
        <span>{en ? "KEEP THINKING" : "继续想一想"} <PrintArrow /></span>
      </div>
    </StudioPage>
  );
}
