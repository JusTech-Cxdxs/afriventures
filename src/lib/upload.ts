// Shared by the browser and the server. A hosting service refuses requests over 4.5 MB, so files go in pieces.
const MB = 1024 * 1024;
export const UPLOAD_PIECE = 3 * MB;
export const UPLOAD_MOST = { picture: 15 * MB, film: 60 * MB, all: 450 * MB };
/** The size of the free database, shown beside the space used. */
export const DATABASE_ROOM = 512 * MB;

/** Sends a file piece by piece, telling `progress` how far it has got (0 to 1). */
export async function sendFile(file: File, progress: (done: number) => void): Promise<{ src?: string; error?: string }> {
  if (file.size > (file.type.startsWith("video/") ? UPLOAD_MOST.film : UPLOAD_MOST.picture)) return { error: file.type.startsWith("video/") ? "A film can be at most 60 MB. Give a larger one as a web address." : "A picture can be at most 15 MB." };
  const id = crypto.randomUUID().replaceAll("-", "");
  const count = Math.max(1, Math.ceil(file.size / UPLOAD_PIECE));
  const answer = async (response: Response) => (await response.json().catch(() => ({ error: "The upload failed." }))) as { src?: string; error?: string };
  try {
    for (let part = 0; part < count; part++) {
      const sent = await answer(await fetch(`/admin/upload?id=${id}&part=${part}`, { method: "POST", body: file.slice(part * UPLOAD_PIECE, (part + 1) * UPLOAD_PIECE) }));
      if (sent.error) return sent;
      progress((part + 1) / (count + 1));
    }
    const kept = await answer(await fetch("/admin/upload", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id, count, name: file.name }) }));
    progress(1);
    return kept;
  } catch {
    return { error: "The connection was lost. Please try again." };
  }
}
