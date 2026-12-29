import { hasDatabase, query } from "@/server/db";
import { send } from "@/server/mail";
import { fingerprint } from "@/server/secret";
import { contacts, teams } from "@/server/settings";

export const dynamic = "force-dynamic";

/** Called once a day by the server's timer: reminds each team of enquiries still unanswered after two days. */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!hasDatabase() || !secret || fingerprint(request.headers.get("authorization") ?? "") !== fingerprint(`Bearer ${secret}`)) return new Response("Not allowed", { status: 401 });
  const rows = await query<{ id: number; team: string; name: string }>("select id, team, name from enquiries where status = 'new' and reminded_at is null and created_at < now() - interval '2 days'");
  const list = await contacts();
  let sent = 0;
  for (const team of await teams()) {
    const waiting = rows.filter((r) => r.team === team.id);
    if (!waiting.length) continue;
    try {
      await send({ to: list.teams[team.id]?.email || list.fallback, subject: `${waiting.length} website enquiries are waiting`, text: waiting.map((r) => `${r.id}: ${r.name}`).join("\n") + `\n\n${process.env.SITE_URL ?? ""}/admin/enquiries` });
      await query("update enquiries set reminded_at = now() where id = any($1)", [waiting.map((r) => r.id)]);
      sent += waiting.length;
    } catch (error) {
      console.error("A reminder was not sent:", (error as Error).message);
    }
  }
  return Response.json({ reminded: sent });
}
