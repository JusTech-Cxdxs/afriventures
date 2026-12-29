import { hasDatabase } from "@/server/db";
import { store } from "@/server/storage";

// No single answer is larger than this when a part is asked for.
const MOST = 4 * 1024 * 1024;
const STEP = 1024 * 1024;

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const file = hasDatabase() ? await store.info((await params).id) : null;
  if (!file) return new Response("Not found", { status: 404 });
  const { id, size } = file;
  // The address changes whenever the file does, so it can be kept for a year.
  const headers: Record<string, string> = { "content-type": file.type, "cache-control": "public, max-age=31536000, immutable", "accept-ranges": "bytes" };
  // Films are fetched in pieces (Safari insists).
  const range = request.headers.get("range")?.match(/^bytes=(\d*)-(\d*)$/);
  if (range && (range[1] || range[2])) {
    const from = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
    const asked = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    if (from > asked) return new Response(null, { status: 416, headers: { "content-range": `bytes */${size}` } });
    const to = Math.min(asked, from + MOST - 1);
    return new Response(new Uint8Array(await store.read(id, from, to)), { status: 206, headers: { ...headers, "content-range": `bytes ${from}-${to}/${size}` } });
  }
  // The whole file goes as a stream, a piece at a time.
  let at = 0;
  const stream = new ReadableStream({
    async pull(out) {
      out.enqueue(new Uint8Array(await store.read(id, at, Math.min(size, at + STEP) - 1)));
      if ((at += STEP) >= size) out.close();
    },
  });
  return new Response(stream, { headers });
}
