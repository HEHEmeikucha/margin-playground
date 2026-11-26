import { EmptyState } from "@/components/empty-state";
import { ExperimentCard } from "@/components/experiment-card";
import { ArchiveIndex } from "@/components/studio/archive-index";
import { Burst } from "@/components/home/home-marks";
import { StudioIntro, StudioPage } from "@/components/studio/studio-ui";
import styles from "@/components/studio/studio.module.css";
import editorial from "@/components/studio/editorial.module.css";
import { getPublishedExperiments } from "@/lib/experiments";
import { editionMetadata, type Locale } from "@/lib/locale";

export const playgroundMetadata = (locale: Locale) => locale === "en"
  ? editionMetadata(locale, "/play", "Playground", "Browse the games and experiments inside MARGIN.")
  : editionMetadata(locale, "/play", "游乐场", "进入 MARGIN 游乐场，体验小游戏、互动作品和自我探索。");

export function PlaygroundPage({ locale }: { locale: Locale }) {
  const en = locale === "en";
  const publishedExperiments = getPublishedExperiments(locale);

  return (
    <StudioPage>
      <div className={editorial.playIntro}>
        <StudioIntro label="THE PLAYGROUND / INDEX 001" title={en ? <>Things to <em>play with.</em></> : <>来，<em>玩一会儿。</em></>} graphic={
          <svg className={editorial.playGlyph} viewBox="0 0 224 124" fill="none" aria-hidden="true" focusable="false">
            <path d="M214 67c-65 55-211 21-193-28 13-36 126-27 124 12-2 29-62 26-57-1 5-30 75-38 121-27" stroke="currentColor" strokeWidth="3.5" />
            <path d="m193 9 19 15-21 11" stroke="currentColor" strokeWidth="3.5" />
            <path d="m53 81 4 13 15-3-11 9 5 15-12-9-12 10 4-16-12-8 15 2Z" fill="var(--v3-tomato)" stroke="var(--v3-ink)" strokeWidth="1.5" />
          </svg>
        }>
          {en ? "A growing collection of small games, visual experiments, and playful tools. Pick one and see where it takes you."
            : "这里收集可以亲手尝试的小游戏、视觉实验和怪点子。随手选一件，看看会遇见什么。"}
        </StudioIntro>
      </div>

      <section className={editorial.playIndex} aria-labelledby="published-heading">
        <header>
          <p className={styles.meta} lang="en">01 / The collection</p>
          <h2 id="published-heading" className={styles.heading}>{en ? "Published experiments" : "已发布作品"}</h2>
        </header>
        {publishedExperiments.length > 0 ? (
          <ArchiveIndex>
            {publishedExperiments.map((experiment) => <ExperimentCard key={experiment.slug} experiment={experiment} locale={locale} />)}
          </ArchiveIndex>
        ) : (
          <div className={editorial.playEmpty}>
            <EmptyState title={en ? "Nothing to play. Yet." : "还没有可以玩的作品。"} href="/lab" linkLabel={en ? "Visit the Lab" : "去实验室看看"} />
            <div className={editorial.emptyGraphic} aria-hidden="true"><Burst /></div>
          </div>
        )}
      </section>
      <div className={`${styles.endnote} ${styles.meta}`}>
        <span>{en ? "MORE EXPERIMENTS WILL APPEAR HERE." : "更多实验正慢慢成形。"}</span>
        <span>{en ? "KEEP YOUR CURIOSITY OPEN ✳" : "好奇心继续开放 ✳"}</span>
      </div>
    </StudioPage>
  );
}
