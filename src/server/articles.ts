import "server-only";
import type { Article } from "@/lib/article";
import { query } from "./db";

export type Row = { id: number; slug: string; live: Article | null; draft: Article | null; publish_at: Date | null; views: number; updated_at: Date };

/**
 * The first time, the articles that came with the site (or were changed in the admin's old News form)
 * are moved into the articles table, under the same addresses. Never twice: deleting them stays deleted.
 */
export async function seed(builtIn: Article[]) {
  const [done] = await query("select 1 from settings where key = 'articles_moved'");
  if (done) return;
  const [old] = await query<{ live: { articles?: { slug: string; title: string; category: string; date?: string; summary: string; text: string[]; picture: Article["picture"]; link?: { label: string; href: string } }[] } | null }>("select live from content where section = 'news'");
  const list: Article[] = old?.live?.articles
    ? old.live.articles.map((a) => {
        const known = builtIn.find((b) => b.slug === a.slug);
        return { slug: a.slug, title: a.title, category: a.category, author: known?.author ?? "", date: known?.date ?? "", summary: a.summary, picture: a.picture, seoTitle: "", seoDescription: "", blocks: [...a.text.map((t) => ({ type: "paragraph" as const, html: t.replace(/&/g, "&amp;").replace(/</g, "&lt;") })), ...(a.link ? [{ type: "button" as const, label: a.link.label, href: a.link.href }] : [])] };
      })
    : builtIn;
  // Kept in the order given: the first is the newest.
  for (const [i, a] of list.entries()) await query("insert into articles (slug, live, publish_at) values ($1, $2, now() - make_interval(mins => $3)) on conflict (slug) do nothing", [a.slug, JSON.stringify(a), i + 1]);
  await query("insert into settings (key, value) values ('articles_moved', 'true') on conflict (key) do nothing");
}

/** What visitors read, newest first; with `preview`, drafts and scheduled articles too. */
export async function published(preview: boolean): Promise<Article[]> {
  const rows = await query<{ slug: string; value: Article }>(
    preview
      ? "select slug, coalesce(draft, live) as value from articles where coalesce(draft, live) is not null order by coalesce(publish_at, updated_at) desc, id"
      : "select slug, live as value from articles where live is not null and publish_at <= now() order by publish_at desc, id",
  );
  return rows.map((r) => ({ ...r.value, slug: r.slug }));
}
