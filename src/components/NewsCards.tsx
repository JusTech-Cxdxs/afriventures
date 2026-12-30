"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { useLoop } from "@/components/slider/useLoop";
import { day, type Teaser } from "@/lib/article";
import styles from "./NewsCards.module.css";

/**
 * The articles as picture cards. With `row`, phones show them as one sideways row drawn with the
 * finger, part of the next card showing, and dots below.
 */
export function NewsCards({ articles, read, level, row }: { articles: Teaser[]; read: string; level: "h2" | "h3"; row?: boolean }) {
  const Title = level;
  const list = useRef<HTMLUListElement>(null);
  const items = articles.map((a) => (
    <li key={a.slug}>
      <Link href={`/news/${a.slug}`} className={styles.card}>
        <span className={`waits ${styles.picture}`}>
          {a.picture.src ? <Image src={a.picture.src} alt={a.picture.alt} fill sizes="(min-width: 64rem) 30rem, (min-width: 40rem) 50vw, 90vw" quality={85} style={{ objectPosition: a.picture.focus }} /> : null}
        </span>
        <span className={styles.meta}>
          <span>{a.category}</span>
          {a.date ? <span>{day(a.date)}</span> : null}
        </span>
        <Title>{a.title}</Title>
        <p>{a.summary}</p>
        <span className="more">{read}</span>
      </Link>
    </li>
  ));
  const { laid, at, show } = useLoop(list, items);
  return (
    <>
      <ul data-row={row || undefined} data-count={articles.length} data-rest={articles.length % 3} data-odd={articles.length % 2 || undefined} className={`${styles.cards} ${row ? styles.row : ""}`} ref={list}>
        {row ? laid : items}
      </ul>
      {row && articles.length > 1 ? (
        <div className={styles.dots}>
          {articles.map((a, i) => (
            <button key={a.slug} type="button" aria-label={a.title} aria-current={i === at || undefined} onClick={() => show(i)}>
              <span />
            </button>
          ))}
        </div>
      ) : null}
    </>
  );
}
