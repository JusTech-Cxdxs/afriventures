"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { type Article, day } from "@/lib/article";
import styles from "./NewsCards.module.css";

export type Teaser = Pick<Article, "slug" | "title" | "category" | "date" | "summary" | "picture">;
export const teaser = ({ slug, title, category, date, summary, picture }: Article): Teaser => ({ slug, title, category, date, summary, picture });

/**
 * The articles as picture cards. With `row`, phones show them as one sideways row drawn with the
 * finger, part of the next card showing, and dots below.
 */
export function NewsCards({ articles, read, level, row }: { articles: Teaser[]; read: string; level: "h2" | "h3"; row?: boolean }) {
  const Title = level;
  const list = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(0);
  const card = (i: number) => list.current!.children[i] as HTMLElement;
  const follow = () => {
    const box = list.current!;
    const step = articles.length > 1 ? card(1).offsetLeft - card(0).offsetLeft : 1;
    // At the far end the last card may not reach the left margin: it still counts as shown.
    setAt(box.scrollLeft >= box.scrollWidth - box.clientWidth - 2 ? articles.length - 1 : Math.round(box.scrollLeft / step));
  };
  return (
    <>
      <ul className={`${styles.cards} ${row ? styles.row : ""}`} ref={list} onScroll={row ? follow : undefined}>
        {articles.map((a) => (
          <li key={a.slug} data-reveal={row ? undefined : true}>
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
        ))}
      </ul>
      {row && articles.length > 1 ? (
        <div className={styles.dots}>
          {articles.map((a, i) => (
            <button key={a.slug} type="button" aria-label={a.title} aria-current={i === at || undefined} onClick={() => list.current!.scrollTo({ left: card(i).offsetLeft - card(0).offsetLeft, behavior: "smooth" })}>
              <span />
            </button>
          ))}
        </div>
      ) : null}
    </>
  );
}
