import type { Link, SiteContent } from "./types";

// News stays out of sight until the first article is added to this list.

export const news: SiteContent["news"] = {
  title: "News",
  description: "News from Afri Ventures and its businesses.",
  back: "All news",
  articles: [],
};

export const newsLinks: Link[] = news.articles.length ? [{ label: news.title, href: "/news" }] : [];
