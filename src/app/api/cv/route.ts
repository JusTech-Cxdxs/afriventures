import { CV_PIECE } from "@/lib/cv";
import { hasDatabase, query } from "@/server/db";
import { allow, visitor } from "@/server/limit";

/** Takes one piece of a large CV. The piece is only used if its message is then sent. */
export async function POST(request: Request) {
  const refused = (status: number) => new Response(null, { status });
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id") ?? "";
  const part = Number(searchParams.get("part"));
  // Only from this site's own pages.
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!hasDatabase() || !/^[0-9a-f]{32}$/.test(id) || (part !== 0 && part !== 1) || !origin || new URL(origin).host !== host) return refused(400);
  if (Number(request.headers.get("content-length")) > CV_PIECE) return refused(413);
  try {
    if (!(await allow("cv", await visitor(), 10, 60))) return refused(429);
    const bytes = Buffer.from(await request.arrayBuffer());
    if (!bytes.length || bytes.length > CV_PIECE) return refused(413);
    // Pieces whose message never came are thrown away.
    await query("delete from cv_parts where at < now() - interval '1 hour'");
    await query("insert into cv_parts (id, part, bytes) values ($1, $2, $3) on conflict do nothing", [id, part, bytes]);
    return refused(204);
  } catch (error) {
    console.error("A piece of a CV could not be saved:", (error as Error).message);
    return refused(500);
  }
}
