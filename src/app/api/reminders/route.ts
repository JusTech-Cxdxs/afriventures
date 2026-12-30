import { forgetOldChats } from "@/server/assistant/settings";
import { hasDatabase, query } from "@/server/db";
import { send } from "@/server/mail";
import { reference } from "@/lib/reference";
import { letter, site } from "@/server/emails";
import { fingerprint } from "@/server/secret";
import { cvMonths, teamAddress, teams } from "@/server/settings";

export const dynamic = "force-dynamic";

/** Called once a day by the server's timer: reminds each team of enquiries still unanswered after two days. */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!hasDatabase() || !secret || fingerprint(request.headers.get("authorization") ?? "") !== fingerprint(`Bearer ${secret}`)) return new Response("Not allowed", { status: 401 });
  const rows = await query<{ id: number; team: string; name: string; created_at: Date }>("select id, team, name, created_at from enquiries where status = 'new' and reminded_at is null and created_at < now() - interval '2 days'");
  let sent = 0;
  for (const team of await teams()) {
    const waiting = rows.filter((r) => r.team === team.id);
    const to = await teamAddress(team.id);
    if (!waiting.length || !to) continue;
    try {
      const mail = await letter("reminder", {
        values: { count: String(waiting.length) },
        side: "Staff",
        tone: "urgent",
        details: waiting.slice(0, 30).map((r) => [reference(r.id, r.created_at), `${r.name}, ${team.who}, ${Math.floor((Date.now() - r.created_at.getTime()) / 86_400_000)} days`]),
        link: `${site()}/admin/enquiries`,
      });
      await send({ to, ...mail });
      await query("update enquiries set reminded_at = now() where id = any($1)", [waiting.map((r) => r.id)]);
      sent += waiting.length;
    } catch (error) {
      console.error("A reminder was not sent:", (error as Error).message);
    }
  }
  // CVs are kept no longer than the time set in the admin, which the privacy page states.
  const gone = await query("update enquiries set cv = null where cv is not null and created_at < now() - make_interval(months => $1) returning id", [await cvMonths()]);
  await forgetOldChats();
  return Response.json({ reminded: sent, cvsDeleted: gone.length });
}
