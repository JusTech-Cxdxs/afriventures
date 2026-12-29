"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { NewsCards } from "@/components/NewsCards";
import type { SiteContent } from "@/content/types";
import { day, type Teaser } from "@/lib/article";
import styles from "./News.module.css";

const PER = 9;
type Labels = Pick<SiteContent["news"], "read" | "everything" | "search" | "none" | "newer" | "older">;

/** The News page: a leading story, then the others, narrowed by category or a word, a page at a time. */
export function NewsList({ articles, labels }: { articles: Teaser[]; labels: Labels }) {
  const [category, setCategory] = useState("");
  const [word, setWord] = useState("");
  const [page, setPage] = useState(0);
  const categories = [...new Set(articles.map((a) => a.category).filter(Boolean))];
  const wanted = word.trim().toLowerCase();
  const found = articles.filter((a) => (!category || a.category === category) && (!wanted || `${a.title} ${a.summary} ${a.category}`.toLowerCase().includes(wanted)));
  // The leading story leads only the whole list, not a search.
  const lead = !category && !wanted ? articles[0] : undefined;
  const rest = lead ? found.slice(1) : found;
  const pages = Math.max(1, Math.ceil(rest.length / PER));
  const at = Math.min(page, pages - 1);
  const choose = (next: string) => {
    setCategory(next);
    setPage(0);
  };
  return (
    <>
      <div className={styles.tools}>
        <div className={styles.chips} role="group" aria-label={labels.everything}>
          {["", ...categories].map((c) => (
            <button key={c} type="button" aria-pressed={c === category} onClick={() => choose(c)}>
              {c || labels.everything}
            </button>
          ))}
        </div>
        <input
          type="search"
          value={word}
          placeholder={labels.search}
          aria-label={labels.search}
          onChange={(e) => {
            setWord(e.target.value);
            setPage(0);
          }}
        />
      </div>
      {lead && at === 0 ? (
        <Link href={`/news/${lead.slug}`} className={styles.leading}>
          <span className={`waits ${styles.leadingPicture}`}>
            {lead.picture.src ? <Image src={lead.picture.src} alt={lead.picture.alt} fill preload sizes="(min-width: 60rem) 45rem, 100vw" quality={90} style={{ objectPosition: lead.picture.focus }} /> : null}
          </span>
          <span className={styles.leadingWords}>
            <span className={styles.meta}>{[lead.category, day(lead.date)].filter(Boolean).join(" · ")}</span>
            <h2>{lead.title}</h2>
            <p>{lead.summary}</p>
            <span className="more">{labels.read}</span>
          </span>
        </Link>
      ) : null}
      {rest.length ? <NewsCards articles={rest.slice(at * PER, (at + 1) * PER)} read={labels.read} level="h2" /> : null}
      {!found.length ? <p className={styles.none}>{labels.none}</p> : null}
      {pages > 1 ? (
        <nav className={styles.pages}>
          <button type="button" className="button" disabled={at === 0} onClick={() => setPage(at - 1)}>
            {labels.newer}
          </button>
          <span>
            {at + 1} / {pages}
          </span>
          <button type="button" className="button" disabled={at === pages - 1} onClick={() => setPage(at + 1)}>
            {labels.older}
          </button>
        </nav>
      ) : null}
    </>
  );
}
