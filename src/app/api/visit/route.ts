import { hasDatabase, query } from "@/server/db";
import { allow, visitor } from "@/server/limit";

/** Adds one to the day's total. Nothing about the person is kept: no address, no cookie, no identifier. */
export async function POST(request: Request) {
  const done = new Response(null, { status: 204 });
  if (!hasDatabase()) return done;
  try {
    const { path, from } = JSON.parse((await request.text()).slice(0, 2000)) as { path?: string; from?: string };
    if (typeof path !== "string" || !/^\/[a-z0-9/-]{0,100}$/.test(path) || !(await allow("visit", await visitor(), 120, 10))) return done;
    const agent = request.headers.get("user-agent") ?? "";
    if (/bot|crawl|spider|preview/i.test(agent)) return done;
    const device = /ipad|tablet/i.test(agent) ? "tablet" : /mobi|android|iphone/i.test(agent) ? "phone" : "computer";
    // The country is known when the server in front names it; otherwise it is left unknown.
    const country = request.headers.get(process.env.COUNTRY_HEADER || "x-vercel-ip-country")?.slice(0, 2).toUpperCase() || "unknown";
    let source = "direct";
    const own = new URL(process.env.SITE_URL || request.url).hostname;
    if (from && URL.canParse(from) && new URL(from).hostname !== own) source = new URL(from).hostname.slice(0, 80);
    await query(
      "insert into visits (page, country, device, source) values ($1, $2, $3, $4) on conflict (day, page, country, device, source) do update set total = visits.total + 1",
      [path, country, device, source],
    );
  } catch (error) {
    console.error("A visit was not counted:", (error as Error).message);
  }
  return done;
}
