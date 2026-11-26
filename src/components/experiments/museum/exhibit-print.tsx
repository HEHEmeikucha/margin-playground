import { useId } from "react";
import type { ExhibitId } from "./exhibits";
import styles from "./museum.module.css";

export function ExhibitPrint({ object }: { object: ExhibitId }) {
  const dots = useId();

  return (
    <svg className={styles.object} viewBox="0 0 192 158" aria-hidden="true" focusable="false">
      <defs>
        <pattern id={dots} width="5" height="5" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.1" fill="var(--v3-ink)" />
        </pattern>
      </defs>
      <path d="M26 151V77a70 70 0 0 1 140 0v74" fill="none" stroke="var(--v3-ink)" strokeWidth="1" strokeDasharray="2 5"/>
      <path d="M1 117q49-36 94-6t96-14v60H1Z" fill={`url(#${dots})`} />
      <g stroke="var(--v3-ink)" strokeWidth="3" strokeLinejoin="round">
        {object === "clock" && <>
          <path d="M79 93h35l20 47H56Z" fill="var(--v3-ink)" />
          <path d="M73 86h35l20 47H50Z" fill="var(--v3-pink)" />
          <circle cx="98" cy="67" r="49" fill="var(--v3-ink)" />
          <circle cx="91" cy="60" r="49" fill="var(--v3-tomato)" />
          <circle cx="91" cy="60" r="37" fill="var(--v3-lime)" />
          <circle cx="91" cy="60" r="29" fill="none" strokeDasharray="1 6" strokeWidth="2" />
          <path d="m91 38 2 9 10 3-9 3-3 10-3-10-9-3 10-3Z" fill="var(--v3-ink)" stroke="none"/>
        </>}
        {object === "letter" && <>
          <path d="m21 65 76-43 75 43v72H21Z" fill="var(--v3-ink)" transform="translate(7 7)" />
          <path d="m21 65 76-43 75 43v72H21Z" fill="var(--v3-tomato)" />
          <path d="m49 86-6-58 92-10 12 68-51 30Z" fill="var(--v3-paper)" />
          <path d="m61 48 54-7m-51 19 43-5" strokeDasharray="5 4" strokeWidth="1.5"/>
          <path d="m21 65 76 49 75-49v72H21Z" fill="var(--v3-lavender)" />
          <path d="m21 137 60-32m34 0 57 32" fill="none" />
          <circle cx="97" cy="112" r="9" fill="var(--v3-pink)" />
        </>}
        {object === "bottle" && <>
          <path d="M76 30h40v31c0 11 20 19 25 37l7 34q1 14-16 14H59q-17 0-15-14l7-34c5-18 25-26 25-37Z" fill="var(--v3-ink)" transform="translate(6 3)" />
          <path d="M76 30h40v31c0 11 20 19 25 37l7 34q1 14-16 14H59q-17 0-15-14l7-34c5-18 25-26 25-37Z" fill="var(--v3-paper)" />
          <path d="M53 102q24-12 43 1t44-1l6 30q1 12-14 12H59q-15 0-13-12Z" fill="var(--v3-cobalt)" />
          <circle cx="96" cy="108" r="26" fill="var(--v3-tomato)" />
          <path d="M58 116q40-16 77 1m-74 10q33-8 61 0" fill="none" stroke="var(--v3-paper)" strokeWidth="1.5" />
          <path d="M70 32V17q24-9 52 0v15Z" fill="var(--v3-lime)" />
        </>}
        {object === "stone" && <>
          <path d="m30 75 23-35 49-20 45 17 23 43-30 56-58 5-42-19Z" fill="var(--v3-lavender)" transform="translate(6 5)" />
          <path d="m30 75 23-35 49-20 45 17 23 43-30 56-58 5-42-19Z" fill="var(--v3-cobalt)" />
          <path d="m30 75 28 3 25 23 49-13 38-8-30 56-58 5-42-19Z" fill="var(--v3-ink)" />
          <path d="m53 40 36 8 28-8 30-3-15 51-49 13-25-23Z" fill="var(--v3-lavender)" />
          <path d="m83 101 6-53m28-8 15 48M40 122l43-21 57 35" fill="none" />
          <path d="m62 51 21 3-26 14 22 3" fill="none" stroke="var(--v3-paper)" strokeWidth="2" />
        </>}
      </g>
    </svg>
  );
}
