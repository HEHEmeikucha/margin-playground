"use client";

import Link from "./print-link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { issue } from "@/lib/site-navigation";
import { localizedPath } from "@/lib/locale";
import { EditionSwitch, useEdition } from "./edition";
import { Burst } from "./home/home-marks";
import { SiteLinks } from "./site-links";
import styles from "./masthead.module.css";

export function SiteHeader({ compact = false }: { compact?: boolean }) {
  const pathname = usePathname();
  const locale = useEdition();
  const en = locale === "en";
  const menu = useRef<HTMLDetailsElement>(null);
  const toggle = useRef<HTMLElement>(null);

  useEffect(() => {
    function dismissOutside(event: PointerEvent) {
      const details = menu.current;
      if (details?.open && event.target instanceof Node && !details.contains(event.target)) {
        if (details.contains(document.activeElement)) toggle.current?.focus({ preventScroll: true });
        details.open = false;
      }
    }
    document.addEventListener("pointerdown", dismissOutside);
    return () => document.removeEventListener("pointerdown", dismissOutside);
  }, []);

  return (
    <header id="top" tabIndex={-1} className={`${styles.masthead}${compact ? ` ${styles.compact}` : ""}`}>
      <div className={styles.mastInner}>
        <Link className={styles.brand} href="/" aria-label={en ? "MARGIN home" : "MARGIN 中文刊首页"} aria-current={pathname === localizedPath(locale, "/") ? "page" : undefined}>
          <span className={styles.brandBlock}><Burst /></span>
          <span>MARGIN<span className={styles.brandDot}>.</span></span>
        </Link>
        <SiteLinks className={`${styles.navigation} ${styles.desktopNav}`} />
        <div className={styles.editionGroup}>
          {en && <span className={styles.edition}>Independent web zine<br /><span>{issue.volume} / {issue.year}</span></span>}
          <EditionSwitch className={styles.language} />
        </div>
        <details key={pathname} className={styles.menu} ref={menu}
          onBlur={(event) => {
            if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape" && event.currentTarget.open) {
              event.preventDefault();
              event.currentTarget.open = false;
              toggle.current?.focus({ preventScroll: true });
            }
          }}>
          <summary ref={toggle}>{en ? "Menu" : "菜单"} <span aria-hidden="true" /></summary>
          <SiteLinks className={styles.navigation} onNavigate={() => {
            toggle.current?.focus({ preventScroll: true });
            if (menu.current) menu.current.open = false;
          }} />
        </details>
      </div>
    </header>
  );
}
