import "server-only";
import { getContent } from "@/content";
import { build, type Company, type EmailKind, EMAILS, type Letter, REASONS, type Strip, stripOf, type STRIPS, type Words } from "@/lib/email";
import { addressLine, officeFor } from "@/lib/office";
import { realNumber } from "@/lib/phone";
import { siteUrl } from "@/lib/site-url";
import { readSetting } from "./settings";

export type Saved = { words?: Partial<Record<EmailKind, Partial<Words>>>; strips?: Record<string, Strip> };

export const emailSettings = async (): Promise<Saved> => (await readSetting<Saved>("emails")) ?? {};

/** What staff have set, over the words the design came with. */
export async function wordsFor(kind: EmailKind): Promise<Words> {
  return { ...EMAILS.find((e) => e.kind === kind)!.words, ...(await emailSettings()).words?.[kind] };
}

export async function stripFor(kind: EmailKind, business = "", part = ""): Promise<Strip | undefined> {
  const found = stripOf(kind, business, part);
  return found ? stripNow(found, await emailSettings()) : undefined;
}

/** The strip as staff have it. A logo that does not belong to the business never shows. */
export function stripNow(of: (typeof STRIPS)[number], saved: Saved): Strip {
  const own = saved.strips?.[of.id];
  return own ? { title: own.title, text: own.text ?? of.strip.text, logos: own.logos.filter((id) => of.allowed.includes(id)) } : { ...of.strip, logos: [...of.strip.logos] };
}

/** The sender's details, with the foot of the office of `country`: the general contact when none is named. */
export async function company(country = ""): Promise<Company> {
  const content = await getContent("en");
  const office = officeFor(content, country);
  const { name, tagline, groupLine } = content.company;
  return { name, tagline, groupLine, foot: { name: office.company, line: addressLine(office), email: office.email, whatsapp: realNumber(office.whatsapp) } };
}

export const site = () => siteUrl().toString().replace(/\/$/, "");

type Parts = Omit<Letter, "words" | "company" | "site" | "staff" | "reason" | "strip"> & { business?: string; part?: string; country?: string; reason?: string };

/** One email of a kind, ready to send. */
export async function letter(kind: EmailKind, { business, part, country, reason, ...parts }: Parts) {
  const { staff } = EMAILS.find((e) => e.kind === kind)!;
  return build({
    ...parts,
    words: await wordsFor(kind),
    staff,
    company: await company(country),
    site: site(),
    strip: await stripFor(kind, business, part),
    reason: reason ?? (staff ? REASONS.staff : kind === "cv" ? REASONS.cv : REASONS.visitor),
  });
}
