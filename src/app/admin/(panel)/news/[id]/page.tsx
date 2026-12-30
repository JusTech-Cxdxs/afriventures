import Link from "next/link";
import { notFound } from "next/navigation";
import { NewsEditor } from "@/components/admin/NewsEditor";
import { requireUser } from "@/server/auth";
import { query } from "@/server/db";
import type { Row } from "@/server/articles";

export const metadata = { title: "Edit article" };

export default async function EditArticle({ params }: { params: Promise<{ id: string }> }) {
  await requireUser("news");
  const [row] = await query<Row>("select id, slug, live, draft, publish_at, views, updated_at from articles where id = $1", [Number((await params).id) || 0]);
  if (!row) notFound();
  const categories = await query<{ c: string }>("select distinct coalesce(draft, live) ->> 'category' as c from articles order by 1");
  const article = (row.draft ?? row.live)!;
  return (
    <>
      <p><Link href="/admin/news">← News</Link></p>
      <NewsEditor
        key={row.id}
        id={row.id}
        initial={{ ...article, slug: row.live && !row.draft ? row.slug : article.slug || (row.slug.startsWith("new-") ? "" : row.slug) }}
        published={Boolean(row.live)}
        scheduled={row.publish_at && row.publish_at > new Date() ? row.publish_at.toISOString() : ""}
        address={row.slug}
        changed={Boolean(row.live && row.draft)}
        categories={categories.map((r) => r.c).filter(Boolean)}
      />
    </>
  );
}
