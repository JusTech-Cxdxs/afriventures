import { seen } from "@/server/access";
import { currentUser } from "@/server/auth";
import { query } from "@/server/db";

/** A CV is private: only those who may see the enquiry can fetch it. A PDF may be viewed; the rest download. */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  if (!user) return new Response("Please sign in.", { status: 401 });
  const own = seen(user, 2);
  const [found] = await query<{ cv: Buffer; cv_name: string }>(`select cv, cv_name from enquiries where id = $1 and cv is not null and ${own.sql}`, [Number((await params).id) || 0, ...own.values]);
  if (!found) return new Response("Not found", { status: 404 });
  const view = new URL(request.url).searchParams.has("view") && /\.pdf$/i.test(found.cv_name);
  // Sent in pieces: a hosting service caps the size of a reply that is sent whole.
  const file = new Uint8Array(found.cv);
  let sent = 0;
  const stream = new ReadableStream({
    pull(out) {
      out.enqueue(file.subarray(sent, (sent += 64 * 1024)));
      if (sent >= file.length) out.close();
    },
  });
  return new Response(stream, {
    headers: {
      "content-type": view ? "application/pdf" : "application/octet-stream",
      "content-disposition": `${view ? "inline" : "attachment"}; filename="${found.cv_name.replace(/["\\]/g, "_")}"`,
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    },
  });
}
