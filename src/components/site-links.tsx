"use client";

import Link from "./print-link";
import { usePathname } from "next/navigation";
import { currentLocation, footerNavigation, siteNavigation } from "@/lib/site-navigation";
import { localizedPath } from "@/lib/locale";
import { PrintArrow } from "./home/home-marks";
import { useEdition } from "./edition";

export function SiteLinks({ className, footer = false, onNavigate }: {
  className?: string;
  footer?: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const locale = useEdition();
  const en = locale === "en";

  return (
    <nav aria-label={footer ? (en ? "Footer navigation" : "页脚导航") : (en ? "Main navigation" : "主导航")} className={className}>
      {(footer ? footerNavigation : siteNavigation).map(({ href, label, zh }) => (
        <Link href={href} key={href} aria-current={currentLocation(pathname, localizedPath(locale, href))} onNavigate={onNavigate}>
          {en ? label : zh}{footer && <PrintArrow />}
        </Link>
      ))}
    </nav>
  );
}
