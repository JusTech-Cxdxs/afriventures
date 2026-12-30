import "server-only";
import { builtIn } from "@/content";
import { add, correct, CORRECTED, TOPPED } from "@/content/top-up";
import { query } from "./db";
import { readSetting, writeSetting } from "./settings";

let done: Promise<void> | null = null;

async function run() {
  const kept = (await readSetting<{ offered: string[]; version: number }>("content_top_up")) ?? { offered: [], version: 0 };
  const offered = new Set(kept.offered);
  const now = new Set<string>();
  const base = builtIn("en");
  const rows = await query<{ section: string; live: unknown; draft: unknown }>("select section, live, draft from content where section = any($1)", [[...TOPPED, ...CORRECTED]]);
  for (const name of TOPPED) add(base[name], base[name], name, new Set(), now);
  for (const row of rows) {
    const name = row.section as (typeof TOPPED)[number];
    // Corrections are made once; after that, staff may write what they like.
    const words = (v: unknown) => (kept.version < 1 ? correct(v) : v);
    const bring = (v: unknown) => (v === null ? null : CORRECTED.includes(name) ? words(v) : add(base[name], words(v), name, offered, new Set()));
    const live = bring(row.live);
    const draft = bring(row.draft);
    if (JSON.stringify([live, draft]) === JSON.stringify([row.live, row.draft])) continue;
    // What was there is kept, so that it can be undone.
    await query("insert into content_history (section, value) values ($1, $2)", [name, row.live === null ? null : JSON.stringify(row.live)]);
    await query("update content set live = $2, draft = $3 where section = $1", [name, live === null ? null : JSON.stringify(live), draft === null ? null : JSON.stringify(draft)]);
  }
  if (kept.version < 1 || [...now].some((x) => !offered.has(x))) await writeSetting("content_top_up", { offered: [...new Set([...offered, ...now])], version: 1 });
}

/** Run before saved content is read, once for each server. A failure is tried again next time. */
export const upToDate = () => (done ??= run().catch((error) => {
  done = null;
  console.error("Saved pages could not be brought up to date:", (error as Error).message);
}));
