import { can } from "@/lib/roles";
import { currentUser } from "@/server/auth";
import { query } from "@/server/db";
import { KIND_NAMES, list } from "@/server/inbox";
import { pages } from "@/server/pages";

export const dynamic = "force-dynamic";

/** Only what the person's role allows. */
export async function GET(request: Request) {
  const user = await currentUser();
  if (!user) return new Response(null, { status: 401 });
  const q = (new URL(request.url).searchParams.get("q") ?? "").trim().slice(0, 100);
  if (q.length < 2) return Response.json([]);
  const has = (s: string) => s.toLowerCase().includes(q.toLowerCase());
  const groups: { label: string; hits: { title: string; text?: string; href: string }[] }[] = [];
  const found = await list(user, { q, kind: user.role === "hr" ? "cv" : "" }, 1);
  groups.push({ label: "Enquiries", hits: found.rows.slice(0, 6).map((r) => ({ title: r.name, text: `${KIND_NAMES[r.kind]} · ${r.message.slice(0, 80)}`, href: `/admin/enquiries/${r.id}` })) });
  if (can(user, "news")) {
    const rows = await query<{ id: number; title: string | null }>("select id, coalesce(draft ->> 'title', live ->> 'title') as title from articles where coalesce(draft ->> 'title', live ->> 'title') ilike $1 limit 6", [`%${q.replace(/[\\%_]/g, "\\$&")}%`]);
    groups.push({ label: "News", hits: rows.map((r) => ({ title: r.title || "Untitled", href: `/admin/news/${r.id}` })) });
  }
  const places = Object.entries(pages()).flatMap(([id, p]) => (can(user, p.area) ? p.parts.map((part) => ({ title: `${p.title}: ${part.title}`, href: p.area === "pages" ? `/admin/pages/${id}` : `/admin/${id}` })) : []));
  groups.push({ label: "Pages", hits: [...new Map(places.filter((p) => has(p.title)).map((p) => [p.href, p])).values()].slice(0, 6) });
  if (can(user, "people")) {
    const rows = await query<{ id: number; name: string; email: string }>("select id, name, email from users where name ilike $1 or email ilike $1 limit 5", [`%${q.replace(/[\\%_]/g, "\\$&")}%`]);
    groups.push({ label: "People", hits: rows.map((r) => ({ title: r.name, text: r.email, href: `/admin/people#p${r.id}` })) });
  }
  return Response.json(groups.filter((g) => g.hits.length), { headers: { "cache-control": "no-store" } });
}
