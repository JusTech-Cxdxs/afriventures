import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import styles from "@/components/page/Article.module.css";
import { getContent } from "@/content";

type Props = { params: Promise<{ locale: string; article: string }> };

async function find({ params }: Props) {
  const { locale, article } = await params;
  const { news } = getContent(locale);
  const found = news.articles.find((a) => a.slug === article);
  if (!found) notFound();
  return { news, article: found };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { article } = await find(props);
  return { title: article.title, description: article.summary };
}

export default async function Article(props: Props) {
  const { news, article } = await find(props);
  return (
    <article className={`wrap section ${styles.article}`}>
      <Link href="/news" className="more">
        {news.back}
      </Link>
      <h1>{article.title}</h1>
      <p className={styles.date}>{article.date}</p>
      {article.picture ? (
        <div className={styles.picture}>
          <Image src={article.picture.src} alt={article.picture.alt} fill preload sizes="(min-width: 48rem) 48rem, 180vw" quality={90} />
        </div>
      ) : null}
      {article.text.map((t) => (
        <p key={t}>{t}</p>
      ))}
    </article>
  );
}
