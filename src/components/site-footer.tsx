import Link from "./print-link";
import { issue } from "@/lib/site-navigation";
import type { Locale } from "@/lib/locale";
import { Burst, PrintArrow } from "./home/home-marks";
import { SiteLinks } from "./site-links";
import styles from "./studio/studio.module.css";

export function SiteFooter({ locale }: { locale: Locale }) {
  const en = locale === "en";
  return (
    <footer className={styles.colophon}>
      <div className={`${styles.sheet} ${styles.footInner}`}>
        <div className={styles.footIdentity}>
          <Link className={styles.footBrand} href="/" aria-label={en ? "MARGIN home" : "MARGIN 中文刊首页"}>
            MARGIN<span>.</span>
          </Link>
          <p>{en ? "Until the next unfinished idea." : "下一个想法，页边见。"}</p>
        </div>
        <Burst className={styles.footMark} />
        <SiteLinks className={styles.footNav} footer />
        <div className={`${styles.meta} ${styles.footRule}`}>
          <span>{issue.volume} / End of issue</span>
          <a className={styles.footTop} href="#top">{en ? "Back to top" : "回到顶部"} <PrintArrow direction="up" /></a>
          <span>© {new Date().getFullYear()} MARGIN</span>
        </div>
      </div>
    </footer>
  );
}
