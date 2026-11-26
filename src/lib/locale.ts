import type { Metadata } from "next";

export type Locale = "zh-CN" | "en";
export const editionCookie = "margin-edition";

export function localizedPath(locale: Locale, path: string): string {
  if (!path.startsWith("/") || path.startsWith("//")) return path;
  const unprefixed = path.replace(/^\/en(?=\/|[?#]|$)/, "") || "/";
  const pathname = unprefixed.startsWith("/") ? unprefixed : `/${unprefixed}`;
  return locale === "en" ? `/en${pathname.replace(/^\/(?=[?#]|$)/, "")}` : pathname;
}

export function editionMetadata(locale: Locale, path: string, title: string, description: string, absolute = false): Metadata {
  return {
    title: absolute ? { absolute: title } : title,
    description,
    alternates: {
      canonical: localizedPath(locale, path),
      languages: {
        "zh-CN": localizedPath("zh-CN", path),
        en: localizedPath("en", path),
        "x-default": localizedPath("zh-CN", path)
      }
    }
  };
}
