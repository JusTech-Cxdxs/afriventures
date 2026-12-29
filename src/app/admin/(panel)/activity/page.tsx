import { Empty } from "@/components/admin/Empty";
import { requireUser } from "@/server/auth";
import { query } from "@/server/db";

export const metadata = { title: "Activity" };

export default async function Activity() {
  await requireUser("activity");
  const rows = await query<{ id: number; at: Date; action: string; name: string | null }>("select a.id, a.at, a.action, u.name from activity a left join users u on u.id = a.user_id order by a.id desc limit 200");
  return (
    <>
      <h1>Activity</h1>
      {rows.length ? (
        <div className="table">
          <table>
            <thead>
              <tr><th>What</th><th>Who</th><th>When</th></tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <th scope="row">{r.action}</th>
                  <td data-label="Who">{r.name ?? "Removed account"}</td>
                  <td data-label="When">{r.at.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty icon="activity" title="Nothing yet" />
      )}
    </>
  );
}
