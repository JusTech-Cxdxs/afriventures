import Link from "next/link";
import { seen } from "@/server/access";
import { requireUser } from "@/server/auth";
import { query } from "@/server/db";
import { teams } from "@/server/settings";

export const metadata = { title: "Enquiries" };

export default async function Enquiries({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status = "" } = await searchParams;
  const user = await requireUser();
  const own = seen(user, 2);
  const rows = await query<{ id: number; created_at: Date; team: string; name: string; status: string; delivered: boolean }>(
    `select id, created_at, team, name, status, delivered from enquiries where (($1 = '' and status <> 'spam') or status = $1) and ${own.sql} order by id desc limit 200`,
    [status, ...own.values],
  );
  const who = new Map((await teams()).map((t) => [t.id, t.who]));
  return (
    <>
      <h1>Enquiries</h1>
      {user.role !== "admin" && !user.team ? <p className="note">Your account belongs to no team, so no enquiries are shown. An administrator can set your team.</p> : null}
      <div className="actions">
        {["", "new", "in progress", "answered", "closed", "spam"].map((s) => (
          <Link key={s} href={s ? `/admin/enquiries?status=${encodeURIComponent(s)}` : "/admin/enquiries"} className={s === status ? "button" : "button quiet"}>
            {s || "all"}
          </Link>
        ))}
        <a href="/admin/export" className="button quiet">Download for Excel</a>
      </div>
      {rows.length ? (
        <ul className="list">
          {rows.map((r) => (
            <li key={r.id}>
              <Link href={`/admin/enquiries/${r.id}`}>
                <span><strong>{r.name}</strong> · {who.get(r.team) ?? r.team}</span>
                <span>
                  {!r.delivered ? <span className="tag">not emailed</span> : null} <span className="tag" data-status={r.status}>{r.status}</span> <span className="muted">{r.created_at.toLocaleDateString("en-GB")}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="card">No enquiries here yet.</p>
      )}
    </>
  );
}
