import Image from "next/image";
import localFont from "next/font/local";
import Link from "@/components/print-link";
import { SiteHeader } from "@/components/site-header";
import { SiteLinks } from "@/components/site-links";
import { editionMetadata } from "@/lib/locale";
import { getExperimentHref, getLabExperiments, getPublishedExperiments } from "@/lib/experiments";
import { issue } from "@/lib/site-navigation";
import "./cover.css";

const sans = localFont({ src: "../fonts/margin-study-sans.woff2", variable: "--cover-sans", weight: "400 900", adjustFontFallback: false, display: "swap" });
const serif = localFont({ src: "../fonts/margin-study-serif.woff2", variable: "--cover-serif", weight: "500 600", adjustFontFallback: false, display: "swap" });
const bricolage = localFont({ src: "../fonts/bricolage-grotesque.woff2", variable: "--cover-bricolage", weight: "800", display: "swap" });
const space = localFont({ src: "../fonts/space-grotesk.woff2", variable: "--cover-space", weight: "400 700", display: "swap" });
const fraunces = localFont({ src: "../fonts/fraunces-italic.woff2", variable: "--cover-fraunces", style: "italic", display: "swap" });

export const metadata = editionMetadata("zh-CN", "/", "MARGIN 中文刊 — 让想法，跑出边界。",
  "一个容纳奇怪实验、有趣游戏和未完成想法的小小角落。探索 MARGIN 的互动作品和灵感便签。", true);

const posters = {
  "museum-of-almost": { tone: "museum", src: "museum.svg", width: 692, height: 424, mark: "OBJECT STUDY / 01" },
  "word-playground": { tone: "word", src: "words.svg", width: 529, height: 364, mark: "WRITING PROOF / 01:00" },
  "seven-sins-seven-virtues": { tone: "quiz", src: "seven-sins.svg", width: 720, height: 560, mark: "TEST LAB / 002" }
} as const;

export default function ChineseHome() {
  const works = [...getLabExperiments(), ...getPublishedExperiments()];
  const museum = works.find(work => work.slug === "museum-of-almost");
  return (
    <div className={`cn-home ${sans.variable} ${serif.variable} ${bricolage.variable} ${space.variable} ${fraunces.variable}`}>
      <SiteHeader compact />
      <main id="main-content" tabIndex={-1}>
        <section className="wrap cover" aria-labelledby="cover-title">
          <div className="register"><span className="register-edition meta" lang="en">{issue.volume} / {issue.year}</span><span className="register-label"><span className="meta" lang="en">COVER / 01</span> 中文刊</span></div>
          <div className="hero">
            <div className="cover-title" data-print-heading>
              <p className="kicker"><span className="meta" lang="en">MARGIN</span><span className="slash" aria-hidden="true">/</span>独立数字创意空间</p>
              <h1 id="cover-title"><span data-line>让想法，</span><span data-line className="runout">跑出边界。</span></h1>
            </div>
            <figure className="bloom">
              <Image src="/images/margin-v3/ink-bloom.svg" alt="" width={694} height={610} fetchPriority="high" loading="eager" />
              <figcaption className="meta" lang="en"><span>M/001 / INK BLOOM</span><span>PLATE A <b aria-hidden="true">✳</b></span></figcaption>
            </figure>
            <div className="hero-actions">
              <p>一个容纳奇怪实验、<span>有趣游戏</span>和未完成想法的小小角落。</p>
              <div className="actions">
                <Link className="ticket" href="/lab">进入实验室 <span aria-hidden="true">↗</span></Link>
                <a className="line-link" href="#experiments">看看最近的作品 <span aria-hidden="true">↓</span></a>
              </div>
            </div>
          </div>
          <div className="opening">
            <div className="opening-quote"><i className="star" aria-hidden="true" /><p><span>一点混乱，</span><span>很多想象。</span></p></div>
            <div className="opening-copy">
              <p className="meta" lang="en">01 / EDITOR&apos;S NOTE</p>
              <p>这里存放还没想完的点子，也留些空白给偶然。你可以逛逛、玩一会儿，再决定要不要继续往下翻。</p>
              {museum && <Link className="line-link" href={getExperimentHref(museum)} prefetch={false}>预览差一点博物馆 <span aria-hidden="true">↗</span></Link>}
            </div>
          </div>
        </section>

        <div className="issue-band">
          <div className="wrap"><span className="meta" lang="en">MARGIN / {issue.volume}</span><p>给未完成的想法留一点空间。</p><a className="line-link" href="#experiments">作品收藏 <span aria-hidden="true">↓</span></a></div>
        </div>

        <section className="wrap works" id="experiments" aria-labelledby="experiments-title" tabIndex={-1}>
          <div className="register"><span className="meta" lang="en">02 / ON VIEW</span><span>作品收藏</span></div>
          <div className="section-title"><h2 id="experiments-title">最近，<span>我们做了些什么。</span></h2><Link className="line-link" href="/lab">查看作品档案 <span aria-hidden="true">↗</span></Link></div>
          <div className="works-grid">
            {works.flatMap(work => {
              if (!(work.slug in posters)) return [];
              const art = posters[work.slug as keyof typeof posters];
              const title = `poster-${work.slug}`;
              const draft = work.status === "in-progress";
              return [(
                <article className={`work ${art.tone}`} key={work.slug}>
                  <Link className="work-link" href={getExperimentHref(work)} aria-labelledby={title} aria-describedby={`${title}-desc`} prefetch={false}>
                    <div className="work-meta"><span className="meta" lang="en">EXP.{work.number} / {issue.year}</span><span className={`status${draft ? "" : " published"}`}>{draft ? "原型" : "已发布"}</span></div>
                    <div className={`art art-${art.tone}`} aria-hidden="true">
                      <Image src={`/images/margin-v3/${art.src}`} alt="" width={art.width} height={art.height} />
                      <p className="meta" lang="en">{art.mark}</p>
                      {art.tone === "museum" && <span className="museum-lettering">那些差一点<span>发生的事。</span></span>}
                      {art.tone === "word" && <><span className="word-lettering">词语<span>游乐场。</span></span><em lang="en">Begin anywhere.</em></>}
                    </div>
                    <div className="work-copy">
                      <div><p className="category">{work.categoryLabel}</p><h3 id={title}>{work.title}</h3><p id={`${title}-desc`}>{art.tone === "quiz" ? "56 道题，观察欲望倾向和美德资源怎样同时出现。" : work.description}</p></div>
                      <span className="arrow-tile" aria-hidden="true">↗</span>
                    </div>
                  </Link>
                </article>
              )];
            })}
          </div>
        </section>

        <section className="notebook" id="notes" aria-labelledby="notes-title">
          <div className="wrap">
            <div className="register"><span className="meta" lang="en">03 / OPEN NOTEBOOK</span><span>未定稿 <b aria-hidden="true">✳</b></span></div>
            <div className="section-title"><h2 id="notes-title">写在页边的<br /><span>那些想法。</span></h2><p className="scribble" aria-hidden="true" lang="en">leave a mark.<svg viewBox="0 0 85 37"><path d="M81 4C66 24 40 30 9 20m12-8L9 20l11 10" /></svg></p></div>
            <div className="note-grid">
              <article className="studio-note">
                <p className="meta" lang="en">STUDIO NOTE / 01</p><h3>给四件差一点发生的事，留一间屋子。</h3>
                <p>一只钟、一封信、一只瓶子、一块石头。在博物馆里，每个普通物件都收着一个没有发生的故事。</p>
                <Link className="line-link" href="/lab">来自实验室 <span aria-hidden="true">↗</span></Link>
              </article>
              <article className="idea-note">
                <p className="meta" lang="en">IDEA DESK / M.002</p><h3>先把点子贴在这儿。</h3>
                <ol className="idea-papers" role="list">
                  <li><span className="meta" lang="en">001</span><h4>一个只用沉默的游戏</h4><p>游戏设计</p></li>
                  <li><span className="meta" lang="en">002</span><h4>一张虚构地点的地图</h4><p>生成实验</p></li>
                </ol>
                <Link className="line-link" href="/ideas">翻阅灵感便签 <span aria-hidden="true">↗</span></Link>
              </article>
            </div>
          </div>
        </section>
      </main>

      <footer className="colophon">
        <div className="wrap">
          <div className="register"><span className="meta" lang="en">04 / COLOPHON</span><a className="line-link" href="#top">回到封面 <span aria-hidden="true">↑</span></a></div>
          <div className="footer-grid">
            <div><p className="footer-brand" lang="en">MARGIN<span>.</span></p><p className="signoff">下一个想法，页边见。</p></div>
            <i className="star" aria-hidden="true" /><SiteLinks footer />
          </div>
          <div className="footer-meta"><span className="meta" lang="en">{issue.volume} / END OF ISSUE</span><span className="meta" lang="en">© {issue.year} MARGIN</span></div>
        </div>
      </footer>
    </div>
  );
}
