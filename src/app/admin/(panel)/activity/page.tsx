import { requireUser } from "@/server/auth";
import { query } from "@/server/db";

export const metadata = { title: "Activity" };

export default async function Activity() {
  await requireUser("admin");
  const rows = await query<{ id: number; at: Date; action: string; name: string | null }>("select a.id, a.at, a.action, u.name from activity a left join users u on u.id = a.user_id order by a.id desc limit 200");
  return (
    <>
      <h1>Activity</h1>
      <div className="card">
        {rows.map((r) => (
          <p key={r.id}>{r.action} <span className="muted">· {r.name ?? "Removed account"} · {r.at.toLocaleString("en-GB")}</span></p>
        ))}
      </div>
    </>
  );
}
