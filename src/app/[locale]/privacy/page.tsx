import type { Metadata } from "next";
import { getContent } from "@/content";
import styles from "./privacy.module.css";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { privacyPage } = getContent((await params).locale);
  return { title: privacyPage.title, description: privacyPage.description };
}

export default async function Privacy({ params }: Props) {
  const { privacyPage } = getContent((await params).locale);
  return (
    <article className={`wrap section ${styles.page}`}>
      <h1>{privacyPage.title}</h1>
      <p>{privacyPage.updated}</p>
      {privacyPage.sections.map((s) => (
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
