import "server-only";
import { builtIn } from "@/content";
import { merge } from "@/content/merge";
import { problem, samplesFor } from "@/content/shape";
import type { SiteContent } from "@/content/types";
import { query } from "./db";

export type SectionName = keyof SiteContent;

/** The parts of the site as the admin names them. */
export const SECTIONS: Record<SectionName, [title: string, path: string]> = {
  home: ["Homepage", "/"],
  welcome: ["Welcome screen", "/"],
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

export async function readSection(name: SectionName) {
  const base = editable(name);
  const [row] = await query<{ draft: unknown; live: unknown }>("select draft, live from content where section = $1", [name]);
  const [{ count }] = await query<{ count: string }>("select count(*) from content_history where section = $1", [name]);
  return { base, value: merge<unknown>(base, row?.draft ?? row?.live), draft: Boolean(row?.draft), changed: Boolean(row?.live), history: Number(count) };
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
  return { value };
}

export const saveDraft = (name: string, value: unknown) =>
  query("insert into content (section, draft) values ($1, $2) on conflict (section) do update set draft = excluded.draft", [name, JSON.stringify(value)]);

/** Replaces what visitors see, keeping what was there so that it can be undone. */
export async function publish(name: string, value: unknown, userId: number) {
  await query("insert into content_history (section, value, user_id) select $1, (select live from content where section = $1), $2", [name, userId]);
  await query("insert into content (section, live) values ($1, $2) on conflict (section) do update set live = excluded.live, draft = null", [name, value === null ? null : JSON.stringify(value)]);
}

export async function undo(name: string) {
  const [last] = await query<{ value: unknown }>("delete from content_history where id = (select max(id) from content_history where section = $1) returning value", [name]);
  if (!last) return false;
  await query("update content set live = $2, draft = null where section = $1", [name, last.value === null ? null : JSON.stringify(last.value)]);
  return true;
}
