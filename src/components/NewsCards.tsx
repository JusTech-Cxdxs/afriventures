import Image from "next/image";
import Link from "next/link";
import type { SiteContent } from "@/content/types";
import styles from "./NewsCards.module.css";

/** The articles as picture cards, on the homepage and on the News page. */
export function NewsCards({ news, level }: { news: SiteContent["news"]; level: "h2" | "h3" }) {
  const Title = level;
  return (
    <ul className={styles.cards}>
      {news.articles.map((a) => (
        <li key={a.slug} data-reveal>
          <Link href={`/news/${a.slug}`} className={styles.card}>
            <span className={`waits ${styles.picture}`}>
              <Image src={a.picture.src} alt={a.picture.alt} fill sizes="(min-width: 64rem) 30rem, (min-width: 40rem) 50vw, 100vw" quality={85} style={{ objectPosition: a.picture.focus }} />
            </span>
            <span className={styles.meta}>
              <span>{a.category}</span>
              {a.date ? <span>{a.date}</span> : null}
            </span>
            <Title>{a.title}</Title>
            <p>{a.summary}</p>
            <span className="more">{news.read}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
