import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/Breadcrumb";
import { NewsCards } from "@/components/NewsCards";
import { day, minutes, teaser } from "@/lib/article";
import { ReadingProgress, Share } from "@/components/news/ArticleTools";
import { Blocks } from "@/components/news/Blocks";
import styles from "@/components/news/News.module.css";
import { PageHero } from "@/components/page/PageHero";
import { builtIn, getContent } from "@/content";
import { siteUrl } from "@/lib/site-url";

type Props = { params: Promise<{ locale: string; article: string }> };

async function find({ params }: Props) {
  const { locale, article } = await params;
  const content = await getContent(locale);
  const at = content.news.articles.findIndex((a) => a.slug === article);
  if (at < 0) notFound();
  return { ...content, at, article: content.news.articles[at] };
}

// Articles added in the admin after the site was built are made on their first visit.
export const generateStaticParams = () => builtIn("en").news.articles.map((a) => ({ article: a.slug }));

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { article: a } = await find(props);
  const title = a.seoTitle || a.title;
  const description = a.seoDescription || a.summary;
  return {
    title,
    description,
    alternates: { canonical: `/news/${a.slug}` },
    openGraph: { type: "article", title, description, url: `/news/${a.slug}`, images: a.picture.src ? [a.picture.src] : undefined, publishedTime: a.date || undefined, section: a.category || undefined },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function Article(props: Props) {
  const { news, header, slider, company, article: a, at } = await find(props);
  const url = new URL(`/news/${a.slug}`, siteUrl()).href;
  const newer = news.articles[at - 1];
  const older = news.articles[at + 1];
  const others = news.articles.filter((x) => x.slug !== a.slug);
  const related = [...others.filter((x) => x.category === a.category), ...others.filter((x) => x.category !== a.category)].slice(0, 3);
  const data = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: a.title,
    description: a.summary,
    mainEntityOfPage: url,
    image: a.picture.src ? [new URL(a.picture.src, siteUrl()).href] : undefined,
    datePublished: a.date || undefined,
    articleSection: a.category || undefined,
    author: a.author ? { "@type": "Person", name: a.author } : { "@type": "Organization", name: company.name },
    publisher: { "@type": "Organization", name: company.name },
  };
  return (
    <>
      <ReadingProgress slug={a.slug} />
      <article>
        <PageHero>
          <Breadcrumb label={header.breadcrumb} trail={[header.start, { label: news.title, href: "/news" }]} current={a.title} />
          {/* The words and, beside them on a wide screen, the main picture. */}
          <div className={styles.top} data-picture={a.picture.src ? "" : undefined}>
            <div>
              {a.category ? <p className="eyebrow">{a.category}</p> : null}
              <h1>{a.title}</h1>
              <p className="lead">{a.summary}</p>
              <p className={styles.byline}>
                {a.date ? <time dateTime={a.date}>{day(a.date)}</time> : null}
                {a.author ? <span>{`${news.by} ${a.author}`}</span> : null}
                <span>{`${minutes(a)} ${news.minutes}`}</span>
              </p>
            </div>
            {a.picture.src ? (
              <div className={`waits ${styles.main}`}>
                <Image src={a.picture.src} alt={a.picture.alt} fill preload sizes="(min-width: 64rem) 36rem, 100vw" quality={90} style={{ objectPosition: a.picture.focus }} />
              </div>
            ) : null}
          </div>
        </PageHero>
        <div className={`wrap ${styles.body}`}>
          <div className={styles.measure}>
            <Blocks blocks={a.blocks} title={a.title} labels={slider} />
          </div>
          <aside className={styles.aside}>
            <Share title={a.title} url={url} labels={news} />
            <nav className={styles.around}>
              {newer ? (
                <Link href={`/news/${newer.slug}`} rel="prev">
                  <span>{news.previous}</span>
                  <strong>{newer.title}</strong>
                </Link>
              ) : null}
              {older ? (
                <Link href={`/news/${older.slug}`} rel="next">
                  <span>{news.next}</span>
                  <strong>{older.title}</strong>
                </Link>
              ) : null}
            </nav>
          </aside>
        </div>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
      </article>
      {related.length ? (
        <section className={`section ${styles.related}`}>
          <div className="wrap">
            <h2>{news.related}</h2>
            <NewsCards articles={related.map(teaser)} read={news.read} level="h3" row />
          </div>
        </section>
      ) : null}
    </>
  );
}
