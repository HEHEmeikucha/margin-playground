"use client";

import { createContext, useContext } from "react";
import { usePathname } from "next/navigation";
import { editionCookie, localizedPath, type Locale } from "@/lib/locale";

const Edition = createContext<Locale>("zh-CN");

export function EditionProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return <Edition.Provider value={locale}>{children}</Edition.Provider>;
}

export function useEdition() {
  return useContext(Edition);
}

export function EditionSwitch({ className, textClassName }: { className?: string; textClassName?: string }) {
  const locale = useEdition();
  const pathname = usePathname() ?? "/";
  const target = locale === "en" ? "zh-CN" : "en";

  return (
    <div className={className} aria-label={locale === "en" ? "Language edition" : "语言版本"}>
      <span aria-current="true">{locale === "en" ? "EN" : "中文"}</span>
      <span aria-hidden="true"> / </span>
      <a className={textClassName} href={localizedPath(target, pathname)} lang={target} hrefLang={target}
        aria-label={target === "en" ? "Read in English" : "阅读中文版"}
        onClick={(event) => {
          const { search, hash } = window.location;
          event.currentTarget.href = `${localizedPath(target, pathname)}${search}${hash}`;
          // The URL always wins; remember deliberate choices without redirecting shared links.
          document.cookie = `${editionCookie}=${target}; Path=/; Max-Age=31536000; SameSite=Lax${window.location.protocol === "https:" ? "; Secure" : ""}`;
        }}>
        {target === "en" ? "EN" : "中文"}
      </a>
    </div>
  );
}
