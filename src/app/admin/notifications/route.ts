import { seen } from "@/server/access";
import { currentUser } from "@/server/auth";
import { query } from "@/server/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await currentUser();
  if (!user) return new Response(null, { status: 401 });
  const own = seen(user, 1);
  const rows = await query<{ id: number; name: string; message: string; late: boolean }>(
    `select id, name, left(message, 120) as message, created_at < now() - interval '2 days' as late from enquiries
     where ${own.sql} and (status = 'new' or (status = 'in progress' and created_at < now() - interval '2 days')) order by id desc limit 60`,
    own.values,
  );
  const note = (r: (typeof rows)[number]) => ({ id: r.id, title: r.name, detail: r.message });
  return Response.json({ actions: rows.filter((r) => r.late).slice(0, 8).map(note), fresh: rows.filter((r) => !r.late).slice(0, 12).map(note), total: rows.length }, { headers: { "cache-control": "no-store" } });
}
