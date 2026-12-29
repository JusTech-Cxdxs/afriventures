import { Breadcrumb } from "@/components/Breadcrumb";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import styles from "@/components/page/Article.module.css";
import { getContent } from "@/content";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { news } = getContent((await params).locale);
  return { title: news.title, description: news.description };
}

export default async function News({ params }: Props) {
  const { news, header } = getContent((await params).locale);
  // There is no News page until there is something to report.
  if (!news.articles.length) notFound();
  return (
    <div className={`wrap section ${styles.article}`}>
      <Breadcrumb label={header.breadcrumb} trail={[header.start]} current={news.title} />
      <h1>{news.title}</h1>
      <ul className={styles.list}>
        {news.articles.map((a) => (
          <li key={a.slug}>
            <Link href={`/news/${a.slug}`}>
              <p className={styles.date}>{a.date}</p>
              <h2>{a.title}</h2>
              <p>{a.summary}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
