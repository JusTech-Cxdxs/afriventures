import Link from "next/link";
import type { Link as Step } from "@/content/types";
import styles from "./Breadcrumb.module.css";

/** Where the visitor is, starting from Home. */
export function Breadcrumb({ label, trail, current }: { label: string; trail: Step[]; current: string }) {
  return (
    <nav className={styles.crumbs} aria-label={label}>
      <ol>
        {trail.map((s) => (
          <li key={s.href}>
            <Link href={s.href}>{s.label}</Link>
          </li>
        ))}
        <li aria-current="page">
          <span>{current}</span>
        </li>
      </ol>
    </nav>
  );
}
