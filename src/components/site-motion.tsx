"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef } from "react";

export function animatePrintHeading(direction: "in" | "out") {
  const heading = document.querySelector<HTMLElement>("main [data-print-heading]");
  if (!heading?.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  for (const animation of heading.getAnimations()) {
    if (animation.id.startsWith("margin-sheet-")) animation.cancel();
  }
  const animation = heading.animate(
    direction === "in"
      ? [{ opacity: 0.82, translate: "0 4px" }, { opacity: 1, translate: "0 0" }]
      : [{ opacity: 1, translate: "0 0" }, { opacity: 0.84, translate: "0 -2px" }],
    { duration: direction === "in" ? 220 : 180, easing: "cubic-bezier(.22,.65,.28,1)", fill: direction === "out" ? "forwards" : "none" }
  );
  animation.id = `margin-sheet-${direction}`;
  if (direction === "out") {
    // Clear the exit state if a navigation is abandoned before the page swaps.
    animation.onfinish = () => animation.cancel();
  }
}

export function SheetArrival() {
  const pathname = usePathname();
  const previous = useRef(pathname);

  useLayoutEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    animatePrintHeading("in");
  }, [pathname]);

  return null;
}
