import localFont from "next/font/local";

const display = localFont({
  src: "../../app/fonts/bricolage-grotesque.woff2",
  variable: "--studio-bricolage",
  weight: "800",
  display: "swap"
});
const body = localFont({
  src: "../../app/fonts/space-grotesk.woff2",
  variable: "--studio-space",
  weight: "400 700",
  display: "swap"
});
const accent = localFont({
  src: "../../app/fonts/fraunces-italic.woff2",
  variable: "--studio-fraunces",
  weight: "400",
  style: "italic",
  preload: false,
  display: "swap"
});

export const studioFonts = `${display.variable} ${body.variable} ${accent.variable}`;
