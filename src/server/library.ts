import "server-only";
import sharp from "sharp";
import { builtIn } from "@/content";
import sizes from "@/content/picture-sizes.json";
import { store } from "./storage";

export type LibraryItem = { src: string; name: string; alt: string; film: boolean; uploaded: boolean; size: number };

/** Every picture and film that came with the site, and every upload. */
export async function library(): Promise<LibraryItem[]> {
  const found = new Map<string, string>();
  const walk = (v: unknown) => {
    if (typeof v === "string" && /^\/(images|brands|opening|logos)\/.+\.(jpg|jpeg|png|webp|svg|mp4)$/.test(v)) {
      if (!found.has(v)) found.set(v, "");
    } else if (typeof v === "object" && v) {
      const o = v as { src?: unknown; alt?: unknown };
      Object.values(v).forEach(walk);
      if (typeof o.src === "string" && typeof o.alt === "string" && found.has(o.src) && !found.get(o.src)) found.set(o.src, o.alt);
    }
  };
  walk(builtIn("en"));
  const uploads = await store.list();
  return [
    ...uploads.map((u) => ({ src: `/uploads/${u.id}`, name: u.name, alt: u.alt, film: u.type.startsWith("video/"), uploaded: true, size: u.size })),
    ...[...found].sort().map(([src, alt]) => ({ src, name: src.split("/").pop()!, alt, film: src.endsWith(".mp4"), uploaded: false, size: 0 })),
  ];
}

/** How wide a picture is, in pixels; 0 when it is not a picture or cannot be told. */
export async function pixels(item: LibraryItem): Promise<number> {
  if (item.film || item.src.endsWith(".svg")) return 0;
  if (!item.uploaded) return (sizes as Record<string, number>)[item.src] ?? 0;
  try {
    // The size stands at the start of the file.
    const head = await store.read(item.src.split("/").pop()!, 0, Math.min(item.size, 512 * 1024) - 1);
    const meta = await sharp(head).metadata();
    return (meta.orientation ?? 1) > 4 ? meta.height : meta.width;
  } catch {
    return 0;
  }
}
