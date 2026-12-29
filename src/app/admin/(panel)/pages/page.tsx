import Link from "next/link";
import { requireUser } from "@/server/auth";
import { SITE_PAGES, thumbnail } from "@/server/pages";

export const metadata = { title: "Pages" };

export default async function Pages() {
  await requireUser("pages");
  const list = await Promise.all(
    SITE_PAGES().map(async ([id, p]) => {
      let picture = "";
      for (const part of p.parts) if ((picture = await thumbnail(part))) break;
      return { id, title: p.title, parts: p.parts.length, picture };
    }),
  );
  return (
    <>
      <h1>Pages</h1>
      <p className="muted">Choose a page. Its parts are listed in the order visitors see them.</p>
      <ul className="grid">
        {list.map((p) => (
          <li key={p.id}>
            <Link className="tile" href={`/admin/pages/${p.id}`}>
              {p.picture ? <img src={p.picture} alt="" loading="lazy" /> : <img src="/brand/share.jpg" alt="" loading="lazy" />}
              <strong>{p.title}</strong>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
