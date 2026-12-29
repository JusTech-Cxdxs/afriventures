import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/Breadcrumb";
import { NewsCards } from "@/components/NewsCards";
import styles from "@/components/page/Article.module.css";
import { getContent } from "@/content";

type Props = { params: Promise<{ locale: string; article: string }> };

async function find({ params }: Props) {
  const { locale, article } = await params;
  const { news, header } = getContent(locale);
  const found = news.articles.find((a) => a.slug === article);
  if (!found) notFound();
  return { news, header, article: found };
}

export const generateStaticParams = () => getContent("en").news.articles.map((a) => ({ article: a.slug }));

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { article } = await find(props);
  return { title: article.title, description: article.summary, openGraph: { title: article.title, description: article.summary, images: [article.picture.src] } };
}

export default async function Article(props: Props) {
  const { news, header, article } = await find(props);
  return (
    <>
      <article>
        <header className={styles.head}>
          <div className={`wrap ${styles.narrow}`}>
            <Breadcrumb label={header.breadcrumb} trail={[header.start, { label: news.title, href: "/news" }]} current={article.title} />
            <p className="eyebrow">{[article.category, article.date].filter(Boolean).join(" · ")}</p>
            <h1>{article.title}</h1>
            <p className="lead">{article.summary}</p>
          </div>
        </header>
        <div className={`wrap ${styles.narrow} ${styles.body}`}>
          <div className={styles.picture}>
            <Image src={article.picture.src} alt={article.picture.alt} fill preload sizes="(min-width: 52rem) 50rem, 100vw" quality={90} style={{ objectPosition: article.picture.focus }} />
          </div>
          {article.text.map((t) => (
            <p key={t}>{t}</p>
          ))}
          <Link href={article.link.href} className="more">
            {article.link.label}
          </Link>
        </div>
      </article>
      <section className={`section ${styles.others}`}>
        <div className="wrap">
          <h2>{news.title}</h2>
          <NewsCards news={{ ...news, articles: news.articles.filter((a) => a.slug !== article.slug) }} level="h3" />
        </div>
      </section>
    </>
  );
}
