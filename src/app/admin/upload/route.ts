import { can } from "@/lib/roles";
import { UPLOAD_PIECE } from "@/lib/upload";
import { currentUser, log } from "@/server/auth";
import { store } from "@/server/storage";

export async function POST(request: Request) {
  // Only from this site's own pages, and only for those who may change the website.
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const user = await currentUser();
  if (!user || (origin && new URL(origin).host !== host)) return Response.json({ error: "Please sign in again." }, { status: 401 });
  if (!can(user, "media")) return Response.json({ error: "Your account may not upload files." }, { status: 403 });
  const address = new URL(request.url).searchParams;
  const upload = (id: unknown) => (typeof id === "string" && /^[a-f0-9]{32}$/.test(id) ? `${user.id}-${id}` : null);

  if (address.has("part")) {
    const part = Number(address.get("part"));
    const id = upload(address.get("id"));
    const bytes = Buffer.from(await request.arrayBuffer());
    if (!id || !Number.isInteger(part) || part < 0 || part > 40 || !bytes.length || bytes.length > UPLOAD_PIECE) return Response.json({ error: "The upload was not understood." }, { status: 400 });
    await store.piece(id, part, bytes);
    return Response.json({});
  }

  const body = (await request.json().catch(() => ({}))) as { id?: unknown; count?: unknown; name?: unknown };
  const id = upload(body.id);
  if (!id || typeof body.count !== "number" || typeof body.name !== "string") return Response.json({ error: "The upload was not understood." }, { status: 400 });
  const kept = await store.finish(id, body.count, body.name);
  if ("error" in kept) return Response.json(kept, { status: 400 });
  await log(user, `Uploaded ${body.name.slice(0, 120)}`);
  return Response.json(kept);
}
