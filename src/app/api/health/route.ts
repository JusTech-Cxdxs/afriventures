import { hasDatabase, query } from "@/server/db";

export const dynamic = "force-dynamic";

/** For the server's own checks: is the site up, and can it reach its database? */
export async function GET() {
  if (!hasDatabase()) return Response.json({ ok: true, database: "not configured" });
  try {
    await query("select 1");
    return Response.json({ ok: true, database: "up" });
  } catch {
    return Response.json({ ok: false, database: "down" }, { status: 503 });
  }
}
