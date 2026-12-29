import Link from "next/link";
import { SECTIONS } from "@/server/content";
import { query } from "@/server/db";

export const metadata = { title: "Website content" };

export default async function Content() {
  const rows = await query<{ section: string; draft: boolean }>("select section, draft is not null as draft from content");
  return (
    <>
      <h1>Website content</h1>
      <p>Choose a part of the site. Changes can be saved as a draft, previewed, published and undone.</p>
      <ul className="list">
        {Object.entries(SECTIONS).map(([name, [title]]) => (
          <li key={name}>
            <Link href={`/admin/content/${name}`}>
              <strong>{title}</strong>
              {rows.find((r) => r.section === name)?.draft ? <span className="tag">draft waiting</span> : null}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
