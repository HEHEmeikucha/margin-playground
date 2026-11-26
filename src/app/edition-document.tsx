import type { Metadata } from "next";
import localFont from "next/font/local";
import { SheetArrival } from "@/components/site-motion";
import { EditionProvider } from "@/components/edition";
import type { Locale } from "@/lib/locale";
import "./globals.css";

const instrument = localFont({
  src: [
    { path: "./fonts/instrument-serif.woff2", weight: "400", style: "normal" },
    { path: "./fonts/instrument-serif-italic.woff2", weight: "400", style: "italic" }
  ],
  variable: "--font-instrument",
  adjustFontFallback: "Times New Roman",
  display: "swap"
});
const geist = localFont({
  src: "./fonts/geist.woff2",
  weight: "400 700",
  variable: "--font-geist",
  display: "swap"
});
const plex = localFont({
  src: "./fonts/ibm-plex-mono.woff2",
  variable: "--font-plex",
  adjustFontFallback: false,
  display: "swap"
});

export function documentMetadata(locale: Locale): Metadata {
  const en = locale === "en";
  return {
    metadataBase: new URL(process.env.MARGIN_SITE_URL ?? "http://localhost:3000"),
    title: { default: "MARGIN", template: "%s · MARGIN" },
    description: en
      ? "An independent digital creative space for small games, strange experiments, and ideas that need a little room to play."
      : "MARGIN 是一个独立数字创意空间，收录互动实验、小游戏和未完成的想法。"
  };
}

export function EditionDocument({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return (
    <html lang={locale} className={`${instrument.variable} ${geist.variable} ${plex.variable}`}>
      <body>
        <SheetArrival />
        <a className="skip-link" href="#main-content">
          {locale === "en" ? "Skip to content" : "跳到正文"}
        </a>
        <EditionProvider locale={locale}>{children}</EditionProvider>
      </body>
    </html>
  );
}
