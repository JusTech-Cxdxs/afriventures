import { hasDatabase, query } from "@/server/db";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const [file] = hasDatabase() ? await query<{ type: string; bytes: Buffer }>("select type, bytes from files where id = $1", [(await params).id]) : [];
  if (!file) return new Response("Not found", { status: 404 });
  // The address changes whenever the file does, so it can be kept for a year.
  const headers: Record<string, string> = { "content-type": file.type, "cache-control": "public, max-age=31536000, immutable", "accept-ranges": "bytes" };
  // Films are fetched in pieces (Safari insists).
  const range = request.headers.get("range")?.match(/^bytes=(\d*)-(\d*)$/);
  if (range && (range[1] || range[2])) {
    const size = file.bytes.length;
    const from = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
    const to = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    if (from > to) return new Response(null, { status: 416, headers: { "content-range": `bytes */${size}` } });
    return new Response(new Uint8Array(file.bytes.subarray(from, to + 1)), { status: 206, headers: { ...headers, "content-range": `bytes ${from}-${to}/${size}` } });
  }
  return new Response(new Uint8Array(file.bytes), { headers });
}
