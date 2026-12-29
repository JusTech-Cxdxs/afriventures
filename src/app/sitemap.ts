import type { MetadataRoute } from "next";
import { getContent } from "@/content";
import { siteUrl } from "@/lib/site-url";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { businessPages, companyPages, legalPages, news } = await getContent("en");
  const paths = ["/", "/contact", ...[...businessPages, ...companyPages, ...legalPages].map((p) => `/${p.slug}`), ...(news.articles.length ? ["/news", ...news.articles.map((a) => `/news/${a.slug}`)] : [])];
  return paths.map((path) => ({ url: new URL(path, siteUrl()).href }));
}
