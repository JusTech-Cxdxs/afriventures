import type { SiteContent } from "./types";

// What an editor may change, worked out from the content the site came with: the same words, pictures
// and lists, never a new kind of field. Used by the editor in the browser and again on the server.

export type Plain = Record<string, unknown>;
export const isPlain = (v: unknown): v is Plain => typeof v === "object" && v !== null && !Array.isArray(v);

/** Choices fixed by the design: the editor offers only those already in use. */
export const CHOICES = ["layout", "role", "place", "code"];

/** Lists whose entries are pages or teams of the site: they can be reworded, not added or removed. */
export const FIXED = ["businessPages", "companyPages", "legalPages", "contactPage.teams", "home.layout"];
/** Of those, the ones that may still be moved and hidden. */
export const MOVABLE = ["home.layout"];

/** Lists that start empty still need an example of their entries. */
export function samplesFor(section: keyof SiteContent, base: unknown): unknown {
  if (section === "jobs") return { ...(base as Plain), openings: [{ title: "", location: "", text: "", closes: "" }] };
  return base;
}

export const isMedia = (samples: unknown[]) => {
  const filled = samples.filter((s): s is string => typeof s === "string" && s !== "");
  return filled.length > 0 && filled.every((s) => /^\/(images|brands|opening|logos)\//.test(s));
};

/** The keys of a group of like objects: those every one has, and those only some have. */
export function keysOf(samples: unknown[]) {
  const objects = samples.filter(isPlain);
  const all = [...new Set(objects.flatMap(Object.keys))];
  return { all, required: all.filter((k) => objects.every((o) => k in o)) };
}

export const under = (samples: unknown[], key: string) => samples.filter(isPlain).map((o) => o[key]).filter((v) => v !== undefined);
export const entries = (samples: unknown[]) => samples.filter(Array.isArray).flat();

/** Returns what is wrong with a value, or nothing. `listed` says that it is an entry of a list, so it may be hidden. */
export function problem(value: unknown, samples: unknown[], name = "content", listed = false): string | null {
  if (!samples.length) return `${name} is not a field of this site.`;
  if (Array.isArray(value)) {
    const items = entries(samples);
    if (!samples.some(Array.isArray) || value.length > 200) return `${name} is not right.`;
    for (const item of value) {
      const found = problem(item, items, name, true);
      if (found) return found;
    }
    return null;
  }
  if (isPlain(value)) {
    const { all, required } = keysOf(samples);
    // Logos saved before they had an id are still known by their name.
    const missing = required.find((k) => !(k in value) && !(k === "id" && "hidden" in value));
    if (missing) return `${name} needs ${missing}.`;
    if (value.src && "alt" in value && !String(value.alt).trim()) return "Every picture needs a description. One is missing.";
    for (const [key, v] of Object.entries(value)) {
      if (key === "hidden" && listed && typeof v === "boolean") continue;
      const found = all.includes(key) ? problem(v, under(samples, key), key) : `${key} is not a field of this site.`;
      if (found) return found;
    }
    return null;
  }
  if (!samples.some((s) => typeof s === typeof value)) return `${name} is not right.`;
  if (typeof value !== "string") return null;
  if (value.length > 8000) return `${name} is too long.`;
  if (CHOICES.includes(name) && !samples.includes(value)) return `${name} must be one of the offered choices.`;
  if (name === "href" && value && !/^(\/(?!\/)|https:\/\/|mailto:|tel:|#)/.test(value)) return `A link must start with /, # or https://.`;
  if (name === "src" && !value) return "A picture is missing.";
  const web = samples.some((s) => String(s).endsWith(".mp4")) && /^https:\/\/[^\s"'<>]+$/.test(value);
  if (isMedia(samples) && value && !web && !/^\/(images|brands|opening|uploads|logos(\/(certifications|community))?)\/[\w.-]+$/.test(value)) return `${name} must be a picture or film from the list.`;
  if (name === "slug" && !/^[a-z0-9-]+$/.test(value)) return "An address (slug) uses small letters, numbers and hyphens only.";
  return null;
}

/** Fields the design does not show anywhere, so the editor does not offer them. */
export const UNUSED = ["company.website", "home.businesses.cards.picture.caption", "home.companies.cards.picture.caption", "home.impact.picture.caption", "home.join.picture.caption"];
