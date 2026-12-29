import { en } from "./en";
import type { SiteContent } from "./types";

/** Languages that are published. French and Portuguese join when their text has been checked. */
export const locales = ["en"] as const;
type Locale = (typeof locales)[number];

const content: Record<Locale, SiteContent> = { en };

export function getContent(locale: string): SiteContent {
  return content[locale as Locale] ?? content.en;
}
