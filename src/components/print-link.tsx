"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { animatePrintHeading } from "./site-motion";
import { useEdition } from "./edition";
import { localizedPath } from "@/lib/locale";

export default function PrintLink({ href, onNavigate, ...props }: Omit<ComponentProps<typeof Link>, "href" | "onNavigate"> & {
  href: string;
  onNavigate?: () => void;
}) {
  const target = localizedPath(useEdition(), href);
  return (
    <Link {...props} href={target} onNavigate={() => {
      onNavigate?.();
      if (new URL(target, window.location.href).pathname !== window.location.pathname) animatePrintHeading("out");
    }} />
  );
}
