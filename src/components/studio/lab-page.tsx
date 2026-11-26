import { EmptyState } from "@/components/empty-state";
import { ExperimentCard } from "@/components/experiment-card";
import { ArchiveIndex } from "@/components/studio/archive-index";
import { PrintNotice, Register, StudioIntro, StudioPage } from "@/components/studio/studio-ui";
import editorial from "@/components/studio/editorial.module.css";
import { getLabExperiments } from "@/lib/experiments";
import { editionMetadata, type Locale } from "@/lib/locale";

export const labMetadata = (locale: Locale) => locale === "en"
  ? editionMetadata(locale, "/lab", "The Lab", "Prototypes, works in progress, and experiments in motion.")
  : editionMetadata(locale, "/lab", "实验与作品", "翻阅 MARGIN 的作品档案，体验正在成形的原型和互动实验。");

export function LabPage({ locale }: { locale: Locale }) {
  const en = locale === "en";
  const worksInProgress = getLabExperiments(locale);

  return (
    <StudioPage>
      <div className={editorial.labIntro}>
        <StudioIntro label={en ? "Behind the experiments" : "THE LAB / EXPERIMENT ARCHIVE"}
          title={en ? <>Welcome to<br /><em>the lab.</em></> : <>实验与<br /><em>作品。</em></>}
          graphic={<div className={editorial.stamp} lang="en"><Register /><strong>LAB</strong></div>}>
          {en ? "Not every idea arrives fully formed. This is a peek at the prototypes, experiments, and strange little things currently being made."
            : "想法不是一开始就完整。这里收录正在试做的原型、实验，还有一些暂时说不清是什么的小东西。"}
        </StudioIntro>
      </div>

      <section className={editorial.catalogue} aria-labelledby="lab-index">
        <PrintNotice title={en ? "Work in progress is still progress." : "未完成，也是作品的一部分。"}>
          {en ? "Some things are being tested. Some are only a sketch. That is the fun part." : "有的正在测试，有的还只是草图。不妨看看它们现在的样子。"}
        </PrintNotice>
        <h2 className="sr-only" id="lab-index">{en ? "Experiment index" : "作品索引"}</h2>
        {worksInProgress.length > 0 ? (
          <ArchiveIndex>
            {worksInProgress.map((experiment) => <ExperimentCard key={experiment.slug} experiment={experiment} locale={locale} />)}
          </ArchiveIndex>
        ) : (
          <EmptyState title={en ? "The Lab is quiet for now." : "实验室暂时安静。"} href="/ideas" linkLabel={en ? "Explore the Idea Desk" : "翻阅灵感便签"} />
        )}
      </section>
    </StudioPage>
  );
}
