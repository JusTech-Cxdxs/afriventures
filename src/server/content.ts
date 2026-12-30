import "server-only";
import { builtIn } from "@/content";
import { merge } from "@/content/merge";
import { FIXED, problem, samplesFor } from "@/content/shape";
import { getAt, type Path, setAt } from "@/lib/at";
import type { SiteContent } from "@/content/types";
import { query } from "./db";
import { upToDate } from "./top-up";

export type SectionName = keyof SiteContent;

/** The parts of the site as the admin names them. */
export const SECTIONS: Record<SectionName, [title: string, path: string]> = {
  home: ["Homepage", "/"],
  welcome: ["Welcome screen", "/"],
  chat: ["The assistant's words", "/"],
  businessPages: ["Business pages", "/agro-inputs"],
  companyPages: ["About, ESG and Careers", "/about"],
  news: ["News", "/news"],
  jobs: ["Job openings", "/careers"],
  offices: ["Companies and offices by country", "/contact"],
  brands: ["Vehicle brands and films", "/mobility-solutions"],
  film: ["Corporate video", "/"],
  logos: ["Logos and certifications", "/#brands"],
  company: ["Company details, social links and tagline", "/"],
  header: ["Header", "/"],
  menu: ["Menus", "/"],
  footer: ["Footer", "/"],
  contactPage: ["Contact page", "/contact"],
  legalPages: ["Privacy, Cookies and Terms", "/privacy"],
  cookies: ["Cookie notice", "/"],
  search: ["Search", "/"],
  language: ["Language menu", "/"],
  theme: ["Light and dark switch", "/"],
  businessLabels: ["Small labels on business pages", "/agro-inputs"],
  slider: ["Picture slider labels", "/"],
  notFound: ["Page not found", "/missing"],
};

/** What the page editor offers of a section. Articles are written in News, not here. */
function editable(name: SectionName): unknown {
  if (name !== "news") return builtIn("en")[name];
  const { articles: _, ...words } = builtIn("en").news;
  return words;
}

export const isSection = (name: string): name is SectionName => name in SECTIONS && name in builtIn("en");

/** A section as visitors see it, and as the admin is changing it. */
export async function readSection(name: SectionName) {
  const base = editable(name);
  await upToDate();
  const [row] = await query<{ draft: unknown; live: unknown }>("select draft, live from content where section = $1", [name]);
  const [{ count }] = await query<{ count: string }>("select count(*) from content_history where section = $1", [name]);
  const live = merge<unknown>(base, row?.live);
  const draft = row?.draft ? merge<unknown>(base, row.draft) : null;
  return { base, live, draft, value: draft ?? live, history: Number(count) };
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** What one part of a section looks like now, for its editor. */
export async function readPart(name: SectionName, path: Path, pick?: string[]) {
  const s = await readSection(name);
  const value = getAt(s.value, path, pick);
  return { value, draft: s.draft !== null && !same(value, getAt(s.live, path, pick)), changed: !same(value, getAt(s.base, path, pick)), history: s.history };
}

export function parse(name: SectionName, json: string): { value: unknown } | { error: string } {
  let value: unknown;
  try {
    value = JSON.parse(json);
  } catch {
    return { error: "The changes could not be read. Reload the page and try again." };
  }
  const found = problem(value, [samplesFor(name, editable(name))]);
  if (found) return { error: found };
  const keys = (v: unknown) =>
    JSON.stringify(name === "contactPage" ? (v as SiteContent["contactPage"]).teams.map((t) => t.id) : (v as { slug: string }[]).map((p) => p.slug));
  if ((name === "contactPage" || name.endsWith("Pages")) && keys(value) !== keys(builtIn("en")[name]))
    return { error: "Pages and teams cannot be added, removed or given a new address here." };
  for (const fixed of FIXED.filter((f) => f !== "home.layout" && (f === name || f.startsWith(`${name}.`)))) {
    const list = getAt(value, fixed.split(".").slice(1)) as { hidden?: boolean }[];
    if (list.some((p) => p.hidden)) return { error: "Pages and teams cannot be hidden." };
  }
  return { value };
}

export const saveDraft = (name: string, value: unknown) =>
  query("insert into content (section, draft) values ($1, $2) on conflict (section) do update set draft = excluded.draft", [name, value === null ? null : JSON.stringify(value)]);

/** Replaces what visitors see, keeping what was there so that it can be undone. `draft` is what stays unpublished. */
export async function publish(name: string, value: unknown, userId: number | null, draft: unknown = null) {
  await query("insert into content_history (section, value, user_id) select $1, (select live from content where section = $1), $2", [name, userId]);
  await query("insert into content (section, live, draft) values ($1, $2, $3) on conflict (section) do update set live = excluded.live, draft = excluded.draft", [name, value === null ? null : JSON.stringify(value), draft === null ? null : JSON.stringify(draft)]);
}

/** Publishes one part, leaving drafts of other parts of the section as drafts. */
export async function publishPart(name: SectionName, path: Path, pick: string[] | undefined, part: unknown, userId: number) {
  const s = await readSection(name);
  const live = setAt(s.live, path, part, pick);
  const found = parse(name, JSON.stringify(live));
  if ("error" in found) return found;
  const draft = s.draft === null ? null : setAt(s.draft, path, part, pick);
  await publish(name, found.value, userId, draft === null || same(draft, live) ? null : draft);
  return found;
}

export async function draftPart(name: SectionName, path: Path, pick: string[] | undefined, part: unknown) {
  const s = await readSection(name);
  const draft = setAt(s.value, path, part, pick);
  const found = parse(name, JSON.stringify(draft));
  if ("error" in found) return found;
  await saveDraft(name, same(draft, s.live) ? null : found.value);
  return found;
}

export async function discardPart(name: SectionName, path: Path, pick?: string[]) {
  const s = await readSection(name);
  if (s.draft === null) return;
  const draft = setAt(s.draft, path, getAt(s.live, path, pick), pick);
  await saveDraft(name, same(draft, s.live) ? null : draft);
}

export async function undo(name: string) {
  const [last] = await query<{ value: unknown }>("delete from content_history where id = (select max(id) from content_history where section = $1) returning value", [name]);
  if (!last) return false;
  await query("update content set live = $2, draft = null where section = $1", [name, last.value === null ? null : JSON.stringify(last.value)]);
  return true;
}
