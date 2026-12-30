import { getContent } from "@/content";
import { officeFor } from "@/lib/office";
import { connectionCountry } from "@/server/place";

/** The office for this visitor: the country asked for, or else the country of the connection. */
export async function GET(request: Request) {
  const chosen = new URL(request.url).searchParams.get("country")?.slice(0, 60) ?? "";
  return Response.json(officeFor(await getContent("en"), chosen, connectionCountry(request.headers)), { headers: { "cache-control": "private, no-store" } });
}
