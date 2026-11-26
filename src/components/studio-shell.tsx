import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import type { Locale } from "@/lib/locale";
import { studioFonts } from "./studio/studio-fonts";
import styles from "./studio/studio.module.css";

export function StudioShell({ children, locale = "zh-CN" }: { children: React.ReactNode; locale?: Locale }) {
  return (
    <div className={`${styles.studio} ${studioFonts}`}>
      <SiteHeader />
      <main id="main-content" tabIndex={-1}>{children}</main>
      <SiteFooter locale={locale} />
    </div>
  );
}
