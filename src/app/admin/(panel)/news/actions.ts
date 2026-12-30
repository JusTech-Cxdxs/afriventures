"use server";
import { revalidatePath } from "next/cache";
import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { type Article, tidy } from "@/lib/article";
import { log, requireUser } from "@/server/auth";
import { query } from "@/server/db";
import { newToken } from "@/server/secret";

export type Saved = { ok?: string; error?: string; slug?: string };

/** The address the column should carry: the wanted one, or the next free one beside it. */
async function freeSlug(wanted: string, id: number) {
  const base = wanted || `article-${id}`;
  for (let n = 1; ; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    if (!(await query("select 1 from articles where slug = $1 and id <> $2", [slug, id])).length) return slug;
  }
}

const find = async (id: number) => (await query<{ id: number; slug: string; live: Article | null; draft: Article | null }>("select id, slug, live, draft from articles where id = $1", [id]))[0];

async function insert(article: Article) {
  const [{ id }] = await query<{ id: number }>("insert into articles (slug, draft) values ($1, $2) returning id", [`new-${newToken().slice(0, 12)}`, JSON.stringify(article)]);
  return id;
}

export async function newArticle() {
  const user = await requireUser("news");
  const id = await insert(tidy({ author: user.name, blocks: [{ type: "paragraph", html: "" }] }));
  redirect(`/admin/news/${id}`);
}

/** Saved as it is typed. Visitors see nothing until it is published. */
export async function autosave(id: number, json: string): Promise<Saved> {
  await requireUser("news");
  const row = await find(id);
  if (!row) return { error: "This article has been deleted." };
  const article = tidy(JSON.parse(json));
  // A published article keeps its address until the change is published.
  const slug = row.live ? row.slug : await freeSlug(article.slug || tidy({ slug: article.title }).slug, id);
  await query("update articles set draft = $2, slug = $3, updated_at = now() where id = $1", [id, JSON.stringify(article), slug]);
  return { ok: "Saved as a draft", slug };
}

export async function publishArticle(id: number, json: string, when: string): Promise<Saved> {
  const user = await requireUser("news");
  const row = await find(id);
  if (!row) return { error: "This article has been deleted." };
  const article = tidy(JSON.parse(json));
  const missing = [!article.title && "a title", !article.category && "a category", !article.summary && "a lead", !article.picture.src && "a main picture", article.picture.src && !article.picture.alt && "a description of the main picture"].filter(Boolean);
  if (missing.length) return { error: `Before publishing, add ${missing.join(", ")}.` };
  const bare = article.blocks.flatMap((b) => (b.type === "picture" ? [b] : b.type === "gallery" ? b.pictures : [])).some((p) => p.src && !p.alt);
  if (bare) return { error: "Every picture needs a description. One in the article has none." };
  const at = when ? new Date(when) : null;
  if (at && Number.isNaN(at.getTime())) return { error: "The date to publish is not right." };
  const slug = await freeSlug(article.slug || tidy({ slug: article.title }).slug, id);
  article.slug = slug;
  article.date ||= (at ?? new Date()).toISOString().slice(0, 10);
  // Without a new time, an article already out keeps its place in the list.
  await query(
    "update articles set live = $2, draft = null, slug = $3, publish_at = coalesce($4::timestamptz, case when live is null or publish_at > now() then now() else publish_at end), updated_at = now() where id = $1",
    [id, JSON.stringify(article), slug, at?.toISOString() ?? null],
  );
  const later = at && at.getTime() > Date.now();
  await log(user, `${later ? "Scheduled" : "Published"} the article “${article.title}”`);
  revalidatePath("/", "layout");
  return { ok: later ? "Scheduled" : "Published", slug };
}

export async function unpublishArticle(id: number): Promise<Saved> {
  const user = await requireUser("news");
  const row = await find(id);
  if (!row?.live) return { error: "This article is not published." };
  await query("update articles set draft = coalesce(draft, live), live = null, publish_at = null, updated_at = now() where id = $1", [id]);
  await log(user, `Unpublished the article “${row.live.title}”`);
  revalidatePath("/", "layout");
  return { ok: "Unpublished. It is a draft again" };
}

export async function duplicateArticle(data: FormData) {
  const user = await requireUser("news");
  const row = await find(Number(data.get("id")));
  if (!row) return;
  const source = (row.draft ?? row.live)!;
  const id = await insert({ ...source, title: `${source.title} (copy)`, slug: "", date: "" });
  await log(user, `Copied the article “${source.title}”`);
  redirect(`/admin/news/${id}`);
}

export async function removeArticle(data: FormData) {
  const user = await requireUser("news");
  const row = await find(Number(data.get("id")));
  if (row) {
    await query("delete from articles where id = $1", [row.id]);
    await log(user, `Deleted the article “${(row.draft ?? row.live)?.title ?? row.slug}”`);
    revalidatePath("/", "layout");
  }
  redirect("/admin/news");
}

export async function previewArticle(id: number) {
  await requireUser("news");
  const row = await find(id);
  if (!row) return;
  (await draftMode()).enable();
  redirect(`/news/${row.slug}`);
}

export async function previewFromList(data: FormData) {
  await previewArticle(Number(data.get("id")));
}
