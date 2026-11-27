import { ArrowLeft } from "lucide-react";
import Link from "@/components/print-link";
import { StudioShell } from "@/components/studio-shell";
import { StudioPage } from "@/components/studio/studio-ui";
import studio from "@/components/studio/studio.module.css";
import type { Locale } from "@/lib/locale";
import { RuleBreakerPreview } from "./preview";
import styles from "./preview.module.css";

export function RuleBreakerPreviewPage({ locale }: { locale: Locale }) {
  const en = locale === "en";

  return (
    <StudioShell locale={locale}>
      <StudioPage>
        <article className={styles.folio}>
          <div className={studio.detailMast}>
            <Link className={studio.link} href="/lab">
              <ArrowLeft size={16} aria-hidden="true" /> {en ? "Back to the lab" : "返回实验室"}
            </Link>
            <header data-print-heading>
              <p className={`${studio.meta} ${studio.detailMeta}`}>
                <span>CASE 001 / {en ? "RULE BREAKER" : "规则之外"}</span>
                <span className={studio.status}>{en ? "Local preview" : "本地试玩"}</span>
              </p>
              <h1 className={studio.detailTitle}>{en ? "The Wall That Wasn’t" : "那堵不算墙的墙"}<span aria-hidden="true">.</span></h1>
              <p className={studio.lede}>{en ? "Reach the star. For now, the walls block your way." : "到达星星。现在，墙挡住了路。"}</p>
            </header>
          </div>
          <RuleBreakerPreview locale={locale} />
        </article>
      </StudioPage>
    </StudioShell>
  );
}
