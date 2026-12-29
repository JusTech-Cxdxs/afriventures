import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/Breadcrumb";
import { NewsCards } from "@/components/NewsCards";
import styles from "@/components/page/Article.module.css";
import { PageHero } from "@/components/page/PageHero";
import { builtIn, getContent } from "@/content";

type Props = { params: Promise<{ locale: string; article: string }> };

async function find({ params }: Props) {
  const { locale, article } = await params;
  const { news, header } = await getContent(locale);
  const found = news.articles.find((a) => a.slug === article);
  if (!found) notFound();
  return { news, header, article: found };
}

// Articles added in the admin after the site was built are made on their first visit.
export const generateStaticParams = () => builtIn("en").news.articles.map((a) => ({ article: a.slug }));

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { article } = await find(props);
  return { title: article.title, description: article.summary, openGraph: { title: article.title, description: article.summary, images: [article.picture.src] } };
}

export default async function Article(props: Props) {
  const { news, header, article } = await find(props);
  return (
    <>
      <article>
        <PageHero pictures={[article.picture]}>
          <Breadcrumb label={header.breadcrumb} trail={[header.start, { label: news.title, href: "/news" }]} current={article.title} />
          <p className="eyebrow">{[article.category, article.date].filter(Boolean).join(" · ")}</p>
          <h1>{article.title}</h1>
          <p className="lead">{article.summary}</p>
        </PageHero>
        <div className={`wrap ${styles.narrow} ${styles.body}`}>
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
