import type { SiteContent } from "./types";

/**
 * A section saved in the admin is kept whole, so entries the site gains later would never appear in it.
 * This brings them in, once. It only adds: what staff wrote stays, and what they take away afterwards
 * stays away, because every entry the site came with is remembered once it has been offered.
 */

type Plain = Record<string, unknown>;
const plain = (v: unknown): v is Plain => typeof v === "object" && v !== null && !Array.isArray(v);
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Companies are told apart only by name, which staff may change: only those listed here are ever added. */
const NEW_COMPANIES = [
  "Afcott Cameroon Sarl (Auto)",
  "KC Agro Limited", "KC Realty Limited", "Evershine Ventures Limited", "Afri Investments Limited",
  "KC Investments Limited", "Afri Foods Limited", "Afri Auto Limited", "Afri Fisheries Limited",
];
const identity = (v: unknown) => (plain(v) ? String(v.id ?? v.slug ?? v.code ?? (v.email ? (v.name ?? "") : "")) : "");
const mayAdd = (v: unknown) => plain(v) && (v.id ?? v.slug ?? v.code) !== undefined ? true : NEW_COMPANIES.includes((v as Plain).name as string);

/** Words the site has since corrected. Each is changed only where it still reads exactly as it came. */
const CORRECTIONS: [before: unknown, after: unknown][] = [
  [
    [
      "A diversified multinational group with a presence across Africa and international markets, bringing together complementary businesses in agriculture, mobility solutions and strategic ventures. Built on enduring partnerships, operational excellence and a commitment to creating sustainable value and quality products across the markets we serve.",
      "Agriculture offers end-to-end farm solutions spanning the entire value chain, from sourcing quality farm inputs and cultivating high-quality produce to sourcing, processing and exporting agricultural commodities to global markets.",
    ],
    [
      "A diversified multinational group across Africa and international markets, in agriculture, mobility solutions and strategic ventures. Enduring partnerships and operational excellence help us create sustainable value and quality products.",
      "In agriculture we cover the whole value chain, from quality farm inputs and produce to processing and exporting commodities worldwide.",
    ],
  ],
  ["At Dakace village school we provided a science laboratory, a computer laboratory, a library and classroom furniture.", "What we provided at Dakace village school."],
  ["contactus@konceptautos.com", "contact@konceptautos.com"],
  ["JAFZA View 19, Office 1003, Dubai", ""],
  [
    "Write to the company nearest to you. Our regional headquarters is in Dubai, with sales offices in Mumbai, Dubai, Singapore, Ho Chi Minh City and Qingdao.",
    "Write to the company nearest to you. Our regional headquarters is in Dubai. We also have sales offices in Mumbai, Singapore, Ho Chi Minh City and Qingdao.",
  ],
  ["Our regional headquarters is in Dubai, with sales offices in Mumbai, Dubai, Singapore, Ho Chi Minh City and Qingdao.", "Our regional headquarters is in Dubai. We also have sales offices in Mumbai, Singapore, Ho Chi Minh City and Qingdao."],
  ["The century our corporate video counts through: what started then has created strong footprints across Africa.", "A century of growth, with strong footprints across Africa."],
  ["No roles are listed today. Send us your CV and tell us the work you are looking for: we would like to hear from you.", "Send us your CV and tell us the work you are looking for: we would like to hear from you."],
  ["Our corporate video", "Watch our story"],
  ["Play the corporate video", "Play our story"],
  ["Watch our corporate video", "Watch our story"],
];

export function correct(value: unknown, list = CORRECTIONS): unknown {
  const found = list.find(([before]) => same(before, value));
  if (found) return found[1];
  if (Array.isArray(value)) return value.map((v) => correct(v, list));
  if (plain(value)) return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, correct(v, list)]));
  return value;
}

/** `saved` with what the site has gained. `offered` holds what was brought in before; `now` collects what there is today. */
export function add(base: unknown, saved: unknown, path: string, offered: Set<string>, now: Set<string>): unknown {
  if (Array.isArray(base) && Array.isArray(saved)) {
    const out = [...saved];
    let after = -1;
    for (const entry of base) {
      const id = identity(entry);
      if (!id) continue;
      const at = `${path}/${id}`;
      now.add(at);
      let i = out.findIndex((v) => identity(v) === id);
      if (i >= 0) out[i] = add(entry, out[i], at, offered, now);
      else if (!offered.has(at) && mayAdd(entry)) {
        i = after + 1;
        out.splice(i, 0, structuredClone(entry));
        add(entry, entry, at, offered, now);
      }
      if (i >= 0) after = i;
    }
    return out;
  }
  if (plain(base) && plain(saved)) {
    const out: Plain = { ...saved };
    for (const [key, value] of Object.entries(base)) {
      const at = `${path}.${key}`;
      now.add(at);
      if (!(key in out)) {
        if (!offered.has(at)) out[key] = structuredClone(value);
      } else out[key] = add(value, out[key], at, offered, now);
    }
    return out;
  }
  return saved;
}

/** The sections that can gain entries. */
export const TOPPED: (keyof SiteContent)[] = ["businessPages", "companyPages", "offices", "contactPage", "logos"];
/** Saved sections where only the words are corrected. */
export const CORRECTED: (keyof SiteContent)[] = ["home"];
