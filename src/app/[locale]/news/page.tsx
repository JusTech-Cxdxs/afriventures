import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/Breadcrumb";
import { teaser } from "@/components/NewsCards";
import { NewsList } from "@/components/news/NewsList";
import { PageHero } from "@/components/page/PageHero";
import { getContent } from "@/content";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { news } = await getContent((await params).locale);
  return { title: news.title, description: news.description };
}

export default async function News({ params }: Props) {
  const { news, header } = await getContent((await params).locale);
  // There is no News page until there is something to report.
  if (!news.articles.length) notFound();
  return (
    <>
      <PageHero>
        <Breadcrumb label={header.breadcrumb} trail={[header.start]} current={news.title} />
        <h1>{news.title}</h1>
        <p className="lead">{news.homeText}</p>
      </PageHero>
      <div className="wrap section">
        <NewsList articles={news.articles.map(teaser)} labels={{ read: news.read, everything: news.everything, search: news.search, none: news.none, newer: news.newer, older: news.older }} />
      </div>
    </>
  );
}
