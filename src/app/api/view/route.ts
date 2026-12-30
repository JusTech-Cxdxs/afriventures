import { hasDatabase, query } from "@/server/db";
import { allow, visitor } from "@/server/limit";

/** Counts one reading of an article. Nothing about the reader is kept beyond the hour's limit. */
export async function POST(request: Request) {
  if (hasDatabase() && request.headers.get("sec-fetch-site") !== "cross-site") {
    const { slug } = (await request.json().catch(() => ({}))) as { slug?: unknown };
    if (typeof slug === "string" && /^[a-z0-9-]{1,80}$/.test(slug) && (await allow(`view-${slug}`, await visitor(), 1, 60))) await query("update articles set views = views + 1 where slug = $1", [slug]);
  }
  return new Response(null, { status: 204 });
}
