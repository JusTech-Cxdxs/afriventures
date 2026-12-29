import "server-only";
import { builtIn } from "@/content";
import { merge } from "@/content/merge";
import { query } from "./db";
import { publish, SECTIONS, type SectionName } from "./content";
import { pages } from "./pages";

// Where a picture or film appears: in the pages, and in articles.

/** `value` with every `from` turned into `to`. */
function swap(value: unknown, from: string, to: (builtInValue: unknown) => string, base: unknown): unknown {
  if (value === from) return to(base);
  if (Array.isArray(value)) return value.map((v, i) => swap(v, from, to, (base as unknown[] | undefined)?.[i]));
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, swap(v, from, to, (base as Record<string, unknown> | undefined)?.[k])]));
  return value;
}

const holds = (value: unknown, src: string): boolean => value === src || (typeof value === "object" && value !== null && Object.values(value).some((v) => holds(v, src)));

const names = (section: SectionName) => {
  const found = Object.values(pages()).filter((p) => p.area === "pages" && p.parts.some((x) => x.section === section)).map((p) => p.title);
  return found.length ? found : [SECTIONS[section][0]];
};

async function everything() {
  const rows = await query<{ section: string; live: unknown; draft: unknown }>("select section, live, draft from content");
  const articles = await query<{ id: number; live: unknown; draft: unknown }>("select id, live, draft from articles");
  const sections = (Object.keys(SECTIONS) as SectionName[]).map((name) => {
    const row = rows.find((r) => r.section === name);
    // Articles are in their own table.
    const base = name === "news" ? { ...builtIn("en").news, articles: [] } : builtIn("en")[name];
    return { name, base, live: merge<unknown>(base, row?.live), draft: row?.draft ? merge<unknown>(base, row.draft) : null };
  });
  return { sections, articles };
}

/** For every file that is used: the places it is used in. */
export async function usage(list: string[]): Promise<Map<string, string[]>> {
  const { sections, articles } = await everything();
  const out = new Map<string, string[]>();
  for (const src of list) {
    const places = new Set<string>();
    for (const s of sections) if (holds(s.live, src) || holds(s.draft, src)) names(s.name).forEach((n) => places.add(n));
    for (const a of articles) {
      const value = (a.draft ?? a.live) as { title?: string };
      if (holds(a.live, src) || holds(a.draft, src)) places.add(`Article: ${value.title || "Untitled"}`);
    }
    if (places.size) out.set(src, [...places]);
  }
  return out;
}

/** Changes a file everywhere it is used. Each page part can be undone from its editor. */
export async function replace(from: string, to: (builtInValue: unknown) => string, userId: number) {
  const { sections, articles } = await everything();
  for (const s of sections) {
    if (!holds(s.live, from) && !holds(s.draft, from)) continue;
    const draft = s.draft === null ? null : swap(s.draft, from, to, s.base);
    const live = holds(s.live, from) ? swap(s.live, from, to, s.base) : null;
    if (live === null) await query("update content set draft = $2 where section = $1", [s.name, JSON.stringify(draft)]);
    else await publish(s.name, live, userId, draft);
  }
  for (const a of articles) {
    if (!holds(a.live, from) && !holds(a.draft, from)) continue;
    const json = (v: unknown) => (v === null ? null : JSON.stringify(swap(v, from, to, undefined)));
    await query("update articles set live = $2, draft = $3 where id = $1", [a.id, json(a.live), json(a.draft)]);
  }
}
