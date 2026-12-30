import "server-only";
import { createHash } from "node:crypto";
import sharp from "sharp";
import { UPLOAD_MOST } from "@/lib/upload";
import { query } from "./db";

// Uploaded pictures and films. Everything that reads or writes them comes through `store`, so that a
// company server can later keep them on its own disk by replacing this one object.

const MB = 1024 * 1024;

export type Stored = { id: string; name: string; type: string; size: number; alt: string; created_at: Date };

export type Storage = {
  /** Takes one piece of a file that is on its way. */
  piece(upload: string, part: number, bytes: Buffer): Promise<void>;
  /** Joins the pieces, checks the file and keeps it. Returns its address, or what is wrong with it. */
  finish(upload: string, count: number, name: string): Promise<{ src: string } | { error: string }>;
  info(id: string): Promise<Stored | null>;
  /** The bytes from `from` to `to`, both counted. */
  read(id: string, from: number, to: number): Promise<Buffer>;
  list(): Promise<Stored[]>;
  describe(id: string, alt: string): Promise<void>;
  remove(id: string): Promise<void>;
  used(): Promise<number>;
};

/** Recognised by their first bytes, not by the name they arrive with. */
function kind(b: Buffer): [type: string, most: number] | null {
  if (b[0] === 0xff && b[1] === 0xd8) return ["image/jpeg", UPLOAD_MOST.picture];
  if (b.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return ["image/png", UPLOAD_MOST.picture];
  if (b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") return ["image/webp", UPLOAD_MOST.picture];
  if (b.toString("ascii", 4, 8) === "ftyp") return ["video/mp4", UPLOAD_MOST.film];
  return null;
}

const temporary = (upload: string) => `tmp-${upload}`;
const columns = "id, name, type, size::int as size, alt, created_at";

async function used() {
  const [{ total }] = await query<{ total: string }>("select coalesce(sum(size), 0) as total from files");
  return Number(total);
}

/** Where each piece of a file begins and how long it is. */
const pieces = async (id: string) => {
  let at = 0;
  return (await query<{ part: number; length: number }>("select part, octet_length(bytes) as length from file_parts where file_id = $1 order by part", [id])).map((p) => ({ ...p, from: (at += p.length) - p.length }));
};

export const store: Storage = {
  async piece(upload, part, bytes) {
    await query("delete from file_parts where file_id like 'tmp-%' and at < now() - interval '1 day'");
    await query("insert into file_parts (file_id, part, bytes) values ($1, $2, $3) on conflict (file_id, part) do update set bytes = excluded.bytes, at = now()", [temporary(upload), part, bytes]);
  },

  async finish(upload, count, name) {
    const from = temporary(upload);
    const drop = async (error: string) => {
      await query("delete from file_parts where file_id = $1", [from]);
      return { error };
    };
    const list = await pieces(from);
    if (list.length !== count || list.some((p, i) => p.part !== i)) return drop("Part of the file did not arrive. Please try again.");
    const size = list.reduce((all, p) => all + p.length, 0);
    const hash = createHash("sha256");
    const all: Buffer[] = [];
    let found: ReturnType<typeof kind> = null;
    // One piece at a time, so that a large film is never held twice.
    for (const { part } of list) {
      const [{ bytes }] = await query<{ bytes: Buffer }>("select bytes from file_parts where file_id = $1 and part = $2", [from, part]);
      if (part === 0) found = kind(bytes);
      if (!found) return drop("Only JPEG, PNG, WebP pictures and MP4 films can be uploaded.");
      if (size > found[1]) return drop(`This file is too large: at most ${found[1] / MB} MB.`);
      hash.update(bytes);
      if (found[0].startsWith("image/")) all.push(bytes);
    }
    const type = found![0];
    if (type.startsWith("image/")) {
      try {
        await sharp(Buffer.concat(all)).metadata();
      } catch {
        return drop("This picture cannot be read.");
      }
    }
    const id = `${hash.digest("hex").slice(0, 24)}.${type.split("/")[1].replace("jpeg", "jpg")}`;
    const src = `/uploads/${id}`;
    if (await this.info(id)) {
      await query("delete from file_parts where file_id = $1", [from]);
      return { src };
    }
    if ((await used()) + size > UPLOAD_MOST.all) return drop("The database is nearly full. Delete files that are not used, or give a large film as a web address.");
    await query("delete from file_parts where file_id = $1", [id]);
    await query("update file_parts set file_id = $1 where file_id = $2", [id, from]);
    await query("insert into files (id, name, type, size) values ($1, $2, $3, $4) on conflict (id) do nothing", [id, name.slice(0, 120), type, size]);
    return { src };
  },

  async info(id) {
    return (await query<Stored>(`select ${columns} from files where id = $1`, [id]))[0] ?? null;
  },

  async read(id, from, to) {
    // Files kept before there were pieces are whole.
    const [old] = await query<{ bytes: Buffer }>("select substring(bytes from $2 for $3) as bytes from files where id = $1 and bytes is not null", [id, from + 1, to - from + 1]);
    if (old) return old.bytes;
    const wanted = (await pieces(id)).filter((p) => p.from <= to && p.from + p.length > from);
    const out: Buffer[] = [];
    for (const p of wanted) {
      const start = Math.max(0, from - p.from);
      const [{ bytes }] = await query<{ bytes: Buffer }>("select substring(bytes from $3 for $4) as bytes from file_parts where file_id = $1 and part = $2", [id, p.part, start + 1, Math.min(p.length, to - p.from + 1) - start]);
      out.push(bytes);
    }
    return Buffer.concat(out);
  },

  list: () => query<Stored>(`select ${columns} from files order by created_at desc`),
  describe: async (id, alt) => void (await query("update files set alt = $2 where id = $1", [id, alt.slice(0, 300)])),
  async remove(id) {
    await query("delete from file_parts where file_id = $1", [id]);
    await query("delete from files where id = $1", [id]);
  },
  used,
};
