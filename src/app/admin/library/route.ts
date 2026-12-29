import { currentUser } from "@/server/auth";
import { can } from "@/lib/roles";
import { library } from "@/server/library";

export const dynamic = "force-dynamic";

/** The pictures and films an editor can choose from. */
export async function GET() {
  const user = await currentUser();
  if (!user || !(can(user, "media") || can(user, "jobs"))) return Response.json([], { status: 401 });
  return Response.json(await library(), { headers: { "cache-control": "no-store" } });
}
