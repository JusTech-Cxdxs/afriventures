import "server-only";
import { draftMode } from "next/headers";
import { cache } from "react";
import { published, seed } from "@/server/articles";
import { hasDatabase, query } from "@/server/db";
import { en } from "./en";
import { merge } from "./merge";
import type { SiteContent } from "./types";

/** Languages that are published. French and Portuguese join when their text has been checked. */
export const locales = ["en"] as const;
type Locale = (typeof locales)[number];

const content: Record<Locale, SiteContent> = { en };

/** The content as it came with the site, before any change made in the admin. */
export const builtIn = (locale: string): SiteContent => content[locale as Locale] ?? content.en;

async function saved(locale: string, preview: boolean): Promise<SiteContent> {
  const base = builtIn(locale);
  if (!hasDatabase()) return base;
  try {
    // Loaded here, so that the pages of this file need no database to be built.
    await (await import("@/server/top-up")).upToDate();
    const rows = await query<{ section: string; value: unknown }>(`select section, ${preview ? "coalesce(draft, live)" : "live"} as value from content`);
    const content = rows.reduce((all, { section, value }) => (section in all ? { ...all, [section]: merge(all[section as keyof SiteContent], value) } : all), base);
    // Articles have their own store.
    await seed(base.news.articles);
    return { ...content, news: { ...content.news, articles: await published(preview) } };
  } catch (error) {
    // The website stays up with its own content if the database cannot be reached.
    console.error("Saved content could not be read:", (error as Error).message);
    return base;
  }
}

/** Whatever the admin has hidden in any list is left out. */
function withoutHidden<T>(value: T): T {
  if (Array.isArray(value)) return value.filter((v) => !(v as { hidden?: boolean })?.hidden).map(withoutHidden) as T;
  if (typeof value === "object" && value) return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, withoutHidden(v)])) as T;
  return value;
}

/** News is linked only while there is an article to read. */
function withoutEmptyNews(content: SiteContent): SiteContent {
  if (content.news.articles.length) return content;
  const drop = (value: unknown): unknown => {
    if (Array.isArray(value)) return value.filter((v) => (v as { href?: string })?.href !== "/news").map(drop);
    if (typeof value === "object" && value) return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, drop(v)]));
    return value;
  };
  return { ...content, header: drop(content.header), menu: drop(content.menu), footer: drop(content.footer) } as SiteContent;
}

/** What pages show: published changes, or drafts while a signed-in person previews them. */
export const getContent = cache(async (locale: string) => withoutEmptyNews(withoutHidden(await saved(locale, (await draftMode()).isEnabled))));
