"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./editorial.module.css";

export function ArchiveIndex({ children }: { children: ReactNode }) {
  const index = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Next scrolls to a fragment on navigation, but does not focus it.
    const id = window.location.hash.slice(1);
    const entry = id ? document.getElementById(id) : null;
    if (entry && index.current?.contains(entry)) entry.focus({ preventScroll: true });
  }, []);

  return <div className={styles.plates} ref={index}>{children}</div>;
}
