import Link from "next/link";
import { Confirm } from "@/components/admin/Confirm";
import { Empty } from "@/components/admin/Empty";
import { RowMenu } from "@/components/admin/RowMenu";
import { builtIn } from "@/content";
import { day } from "@/lib/article";
import { requireUser } from "@/server/auth";
import { query } from "@/server/db";
import { type Row, seed } from "@/server/articles";
import { duplicateArticle, newArticle, previewFromList, removeArticle } from "./actions";
import { Unpublish } from "./Unpublish";

export const metadata = { title: "News" };

export default async function News() {
  await requireUser("news");
  await seed(builtIn("en").news.articles);
  const rows = await query<Row>("select id, slug, live, draft, publish_at, views, updated_at from articles order by (live is not null), coalesce(publish_at, updated_at) desc, id");
  const newButton = (
    <form action={newArticle}>
      <button type="submit" className="button">New article</button>
    </form>
  );
  return (
    <>
      <div className="head">
        <h1>News</h1>
        {newButton}
      </div>
      {rows.length ? (
        <div className="table">
          <table>
            <thead>
              <tr><th style={{ width: "6rem" }}>Picture</th><th style={{ width: "21%" }}>Title</th><th style={{ width: "13%" }}>Category</th><th>Author</th><th>Date</th><th style={{ width: "12%" }}>Status</th><th style={{ width: "5rem" }}>Views</th><th style={{ width: "17%" }}>Actions</th></tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const a = (r.draft ?? r.live)!;
                const status = !r.live ? "Draft" : r.publish_at && r.publish_at > new Date() ? "Scheduled" : "Published";
                return (
                  <tr key={r.id}>
                    <td>{a.picture.src ? <img className="thumb" src={a.picture.src} alt="" loading="lazy" /> : null}</td>
                    <th scope="row"><Link href={`/admin/news/${r.id}`}>{a.title || "Untitled"}</Link></th>
                    <td data-label="Category">{a.category}</td>
                    <td data-label="Author">{a.author || "–"}</td>
                    <td data-label="Date">{status === "Scheduled" ? r.publish_at!.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : day(a.date)}</td>
                    <td data-label="Status">
                      <span className="tag" data-tone={status === "Published" ? "new" : undefined}>{status}</span>
                      {r.live && r.draft ? <> <span className="tag">changes not published</span></> : null}
                    </td>
                    <td data-label="Views">{r.views}</td>
                    <td>
                      <div className="actions row-actions">
                        <Link href={`/admin/news/${r.id}`}>Edit</Link>
                        <form action={previewFromList}><input type="hidden" name="id" value={r.id} /><button type="submit">Preview</button></form>
                        <RowMenu label={`More for ${a.title || "this article"}`}>
                          <form action={duplicateArticle}><input type="hidden" name="id" value={r.id} /><button type="submit">Duplicate</button></form>
                          {r.live ? <Unpublish id={r.id} /> : null}
                          <Confirm action={removeArticle} id={r.id} label="Delete" question={`Delete “${a.title || "this article"}” for good?`} />
                        </RowMenu>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty icon="news" title="No articles yet">Press “New article” to write the first one.</Empty>
      )}
    </>
  );
}
