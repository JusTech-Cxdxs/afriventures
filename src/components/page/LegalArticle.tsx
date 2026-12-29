import { Breadcrumb } from "@/components/Breadcrumb";
import Link from "next/link";
import type { LegalPage, Link as L } from "@/content/types";
import styles from "./Article.module.css";

export function LegalArticle({ page, others, crumbs }: { page: LegalPage; others: L[]; crumbs: { label: string; trail: L[] } }) {
  return (
    <div className={`wrap section ${styles.legal}`}>
    <nav className={styles.side} aria-label={others.map((o) => o.label).join(", ")}>
      {others.map((o) => (
        <Link key={o.href} href={o.href} aria-current={o.href === `/${page.slug}` ? "page" : undefined}>
          {o.label}
        </Link>
      ))}
    </nav>
    <article className={styles.article}>
      <Breadcrumb {...crumbs} current={page.title} />
      <h1>{page.title}</h1>
      <p className={styles.date}>{page.updated}</p>
      {page.sections.map((s) => (
        <section key={s.title}>
          <h2>{s.title}</h2>
          {s.text.map((t) => (
            <p key={t}>{t}</p>
          ))}
        </section>
      ))}
    </article>
    </div>
  );
}
