import { currentUser, log } from "@/server/auth";
import { keep } from "@/server/files";

export async function POST(request: Request) {
  // Only from this site's own pages.
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const user = await currentUser();
  if (!user || (origin && new URL(origin).host !== host)) return Response.json({ error: "Please sign in again." }, { status: 401 });
  if (Number(request.headers.get("content-length")) > 41 * 1024 * 1024) return Response.json({ error: "This file is too large." }, { status: 413 });
  const file = (await request.formData()).get("file");
  if (!(file instanceof File)) return Response.json({ error: "No file arrived." }, { status: 400 });
  const kept = await keep(file.name, Buffer.from(await file.arrayBuffer()));
  if ("error" in kept) return Response.json(kept, { status: 400 });
  await log(user, `Uploaded ${file.name.slice(0, 120)}`);
  return Response.json(kept);
}
