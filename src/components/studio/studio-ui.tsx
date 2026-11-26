import type { ReactNode } from "react";
import { Burst } from "../home/home-marks";
import styles from "./studio.module.css";

export function StudioPage({ children }: { children: ReactNode }) {
  return <div className={`${styles.sheet} ${styles.page}`}>{children}</div>;
}

export function Register({ className }: { className?: string }) {
  return (
    <svg className={className} aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor">
      <circle cx="12" cy="12" r="6" />
      <path d="M12 1v22M1 12h22" />
    </svg>
  );
}

export function StudioIntro({ label, title, children, graphic }: {
  label: string;
  title: ReactNode;
  children: ReactNode;
  graphic?: ReactNode;
}) {
  return (
    <div className={styles.intro} data-print-heading>
      <div className={styles.introText}>
        <p className={`${styles.meta} ${styles.kicker}`}><Burst />{label}</p>
        <h1>{title}</h1>
        <p className={styles.lede}>{children}</p>
      </div>
      {graphic && <div className={styles.introGraphic} aria-hidden="true">{graphic}</div>}
    </div>
  );
}

export function PrintNotice({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className={styles.notice}>
      <Register />
      <div><strong>{title}</strong><p>{children}</p></div>
    </div>
  );
}
