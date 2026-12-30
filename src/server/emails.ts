import "server-only";
import { getContent } from "@/content";
import { build, type Company, type EmailKind, EMAILS, type Letter, REASONS, type Strip, STRIPS, type Words } from "@/lib/email";
import { siteUrl } from "@/lib/site-url";
import { readSetting } from "./settings";

export type Saved = { words?: Partial<Record<EmailKind, Partial<Words>>>; strips?: Record<string, Strip> };

export const emailSettings = async (): Promise<Saved> => (await readSetting<Saved>("emails")) ?? {};

/** What staff have set, over the words the design came with. */
export async function wordsFor(kind: EmailKind): Promise<Words> {
  return { ...EMAILS.find((e) => e.kind === kind)!.words, ...(await emailSettings()).words?.[kind] };
}

export async function stripFor(kind: EmailKind, business = ""): Promise<Strip | undefined> {
  const all = STRIPS.filter((s) => s.kind === kind);
  const found = all.find((s) => s.id === `${kind}-${business}`) ?? all.find((s) => s.id === kind);
  return found ? ((await emailSettings()).strips?.[found.id] ?? { title: found.strip.title, logos: [...found.strip.logos] }) : undefined;
}

export async function company(): Promise<Company> {
  const c = (await getContent("en")).company;
  return { name: c.name, tagline: c.tagline, groupLine: c.groupLine, address: c.address, email: c.email, whatsapp: c.whatsapp };
}

export const site = () => siteUrl().toString().replace(/\/$/, "");

type Parts = Omit<Letter, "words" | "company" | "site" | "staff" | "reason" | "strip"> & { business?: string; reason?: string };

/** One email of a kind, ready to send. */
export async function letter(kind: EmailKind, { business, reason, ...parts }: Parts) {
  const { staff } = EMAILS.find((e) => e.kind === kind)!;
  return build({
    ...parts,
    words: await wordsFor(kind),
    staff,
    company: await company(),
    site: site(),
    strip: await stripFor(kind, business),
    reason: reason ?? (staff ? REASONS.staff : kind === "cv" ? REASONS.cv : REASONS.visitor),
  });
}
