import "server-only";
import { createHash } from "node:crypto";
import sharp from "sharp";
import { query } from "./db";

const MB = 1024 * 1024;

/** Recognised by their first bytes, not by the name they arrive with. */
function kind(b: Buffer): [type: string, most: number] | null {
  if (b[0] === 0xff && b[1] === 0xd8) return ["image/jpeg", 15 * MB];
  if (b.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return ["image/png", 15 * MB];
  if (b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") return ["image/webp", 15 * MB];
  if (b.toString("ascii", 4, 8) === "ftyp") return ["video/mp4", 40 * MB];
  return null;
}

/** Keeps an upload exactly as it was given. Returns its address, or what is wrong with it. */
export async function keep(name: string, bytes: Buffer): Promise<{ src: string } | { error: string }> {
  const found = kind(bytes);
  if (!found) return { error: "Only JPEG, PNG, WebP pictures and MP4 films can be uploaded." };
  const [type, most] = found;
  if (bytes.length > most) return { error: `This file is too large: at most ${most / MB} MB.` };
  if (type.startsWith("image/")) {
    try {
      await sharp(bytes).metadata();
    } catch {
      return { error: "This picture cannot be read." };
    }
  }
  const id = `${createHash("sha256").update(bytes).digest("hex").slice(0, 24)}.${type.split("/")[1].replace("jpeg", "jpg")}`;
  await query("insert into files (id, name, type, bytes) values ($1, $2, $3, $4) on conflict (id) do nothing", [id, name.slice(0, 120), type, bytes]);
  return { src: `/uploads/${id}` };
}
