import Link from "./print-link";
import { PrintArrow } from "./home/home-marks";
import styles from "./studio/studio.module.css";

export function EmptyState({ title, href, linkLabel }: {
  title: string;
  href: string;
  linkLabel: string;
}) {
  return (
    <div className={styles.empty}>
      <p>{title}</p>
      <Link className={styles.button} href={href}>
        {linkLabel} <PrintArrow />
      </Link>
    </div>
  );
}