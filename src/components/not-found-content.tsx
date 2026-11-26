import Link from "./print-link";
import { Burst, PrintArrow } from "./home/home-marks";
import { StudioPage } from "./studio/studio-ui";
import styles from "./studio/studio.module.css";
import editorial from "./studio/editorial.module.css";
import type { Locale } from "@/lib/locale";

export function NotFoundContent({ locale = "zh-CN" }: { locale?: Locale }) {
  const en = locale === "en";
  return (
    <StudioPage>
      <div className={editorial.errorSheet}>
        <div>
          <p className={styles.meta}>404 / {en ? "Not found" : "此页缺印"}</p>
          <h1 className={styles.errorTitle} data-print-heading>{en ? "This page could not be found." : "这一页没有找到。"}</h1>
          <Link className={styles.button} href="/">{en ? "Back to MARGIN" : "回到 MARGIN 封面"} <PrintArrow /></Link>
        </div>
        <span className={editorial.errorMark} aria-hidden="true"><Burst />404</span>
      </div>
    </StudioPage>
  );
}
