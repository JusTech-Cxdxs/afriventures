import { seen } from "@/server/access";
import { requireUser } from "@/server/auth";
import { query } from "@/server/db";

/** A CV is private: only those who may see the enquiry can fetch it, and it is always downloaded, never shown. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const own = seen(await requireUser(), 2);
  const [found] = await query<{ cv: Buffer; cv_name: string }>(`select cv, cv_name from enquiries where id = $1 and cv is not null and ${own.sql}`, [Number((await params).id) || 0, ...own.values]);
  if (!found) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(found.cv), {
    headers: { "content-type": "application/octet-stream", "content-disposition": `attachment; filename="${found.cv_name.replace(/["\\]/g, "_")}"`, "cache-control": "no-store", "x-content-type-options": "nosniff" },
  });
}
