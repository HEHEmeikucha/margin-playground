import Link from "../print-link";
import { issue } from "@/lib/site-navigation";
import { SiteLinks } from "../site-links";
import { Burst, PrintArrow } from "./home-marks";
import styles from "./home.module.css";

export function HomeColophon() {
  return (
    <footer className={styles.colophon}>
      <div className={styles.shell}>
        <div className={`${styles.footTop} ${styles.mono}`}>
          <span>04 / Colophon</span>
          <a href="#top">Back to top <PrintArrow direction="up" /></a>
        </div>
        <div className={styles.footMain}>
          <div>
            <Link className={styles.footLogo} href="/" aria-label="MARGIN home">MARGIN<span>.</span></Link>
            <p>Until the next unfinished idea.</p>
          </div>
          <Burst className={styles.footMark} />
          <SiteLinks className={styles.footNav} footer />
        </div>
        <div className={`${styles.footBottom} ${styles.mono}`}>
          <span>{issue.volume} / End of issue</span>
          <span>© {new Date().getFullYear()} MARGIN</span>
        </div>
      </div>
    </footer>
  );
}
