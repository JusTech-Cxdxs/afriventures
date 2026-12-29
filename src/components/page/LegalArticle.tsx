import type { LegalPage } from "@/content/types";
import styles from "./Article.module.css";

export function LegalArticle({ page }: { page: LegalPage }) {
  return (
    <article className={`wrap section ${styles.article}`}>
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
  );
}
