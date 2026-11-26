import { Burst } from "@/components/home/home-marks";
import { Register, StudioIntro, StudioPage } from "@/components/studio/studio-ui";
import styles from "@/components/studio/studio.module.css";
import editorial from "@/components/studio/editorial.module.css";
import { editionMetadata, type Locale } from "@/lib/locale";

export const aboutMetadata = (locale: Locale) => locale === "en"
  ? editionMetadata(locale, "/about", "About", "A note about MARGIN.")
  : editionMetadata(locale, "/about", "关于 MARGIN", "一份写在页边的工作室宣言：有些事情，先做出来再说。", true);

export function AboutPage({ locale }: { locale: Locale }) {
  const en = locale === "en";
  return (
    <StudioPage>
      <div className={editorial.aboutIntro}>
        <StudioIntro label={en ? "A note about this place" : "ABOUT THE STUDIO"} title={en ? <>Made out of<br /><em>curiosity.</em></> : <>这个地方，<br /><em>从好奇开始。</em></>} graphic={
          <div className={editorial.signature}>
            <Burst />
            <svg viewBox="0 0 160 104" aria-hidden="true" focusable="false">
              <path d="M2 51Q77-42 158 51 81 143 2 51Z" fill="#d9f15b" stroke="#24231f" strokeWidth="4" />
              <circle cx="80" cy="51" r="27" fill="#3449d8" stroke="#24231f" strokeWidth="3" />
              <path d="M80 28l4 18 15-12-11 15 17 5-20 3-5 16-4-17-18-4 18-5Z" fill="#f2ebdd" />
            </svg>
            <Register />
          </div>
        }>
          {en ? "MARGIN is an independent playground for small games, visual experiments, AI toys, and ideas that are too interesting to leave sitting in a notebook."
            : "MARGIN 是一个独立的数字创意空间。这里放着小游戏、视觉实验，还有那些太有意思、舍不得只写在本子里的念头。"}
        </StudioIntro>
      </div>
      <section aria-labelledby="manifesto-label" className={editorial.manifesto}>
        <p id="manifesto-label" className={styles.meta}>THE MARGIN MANIFESTO / 001 <Register /></p>
        <h2>
          <span>{en ? "Make small things." : "不必每个想法，"}</span>
          <span>{en ? "Make strange things." : "都有一个明确的答案。"}</span>
          <span><em className={styles.accent}>{en ? "Make things just because." : "有些事情，先做出来再说。"}</em></span>
        </h2>
      </section>
    </StudioPage>
  );
}
