import "server-only";
import { getContent } from "@/content";
import { hasDatabase, query } from "./db";

export type MailSettings = { host: string; port: number; secure: boolean; user: string; password: string; from: string };
export type Contacts = { fallback: string; test: string; launched: boolean; teams: Record<string, { email: string; phone: string; address: string }> };
export type Reply = { subject: string; text: string };

export async function readSetting<T>(key: string): Promise<T | null> {
  const [row] = await query<{ value: T }>("select value from settings where key = $1", [key]);
  return row?.value ?? null;
}

export const writeSetting = (key: string, value: unknown) =>
  query("insert into settings (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [key, JSON.stringify(value)]);

/** The people an enquiry can be sent to, as the contact page names them. */
export const teams = async () => (await getContent("en")).contactPage.teams;

// From material/CONTACTS.md. Until a team has its own address, the fallback receives its enquiries.
const TEAM_EMAILS: Record<string, string> = {
  "agro-inputs": "contactus@springfieldagro.com",
  "agro-processing": "contactus@sunola.net",
  "agro-commodities": "contactus@afcott.com",
  mobility: "contactus@kewalramnigeria.com",
};

export async function contacts(): Promise<Contacts> {
  const saved = await readSetting<Partial<Contacts>>("contacts");
  const list: Contacts["teams"] = {};
  for (const { id } of await teams()) list[id] = { phone: "", address: "", ...saved?.teams?.[id], email: saved ? (saved.teams?.[id]?.email ?? "") : (TEAM_EMAILS[id] ?? "") };
  return { fallback: saved?.fallback ?? (await getContent("en")).company.email, test: saved?.test ?? "", launched: saved?.launched ?? false, teams: list };
}

/** Where a team's mail goes. Until launch, everything goes to the test address and nowhere else. */
export async function teamAddress(team: string) {
  const list = await contacts();
  return list.launched ? list.teams[team]?.email || list.fallback : list.test;
}

/** What visitors may see of the team details: never the receiving addresses. */
export async function publicContacts(): Promise<Record<string, { phone: string; address: string }>> {
  if (!hasDatabase()) return {};
  try {
    return Object.fromEntries(Object.entries((await contacts()).teams).map(([id, t]) => [id, { phone: t.phone, address: t.address }]));
  } catch {
    return {};
  }
}

/** The addresses typed for a team, one or several. */
export const addresses = (text: string) => text.split(/[,;\s]+/).filter(Boolean);
export const isEmail = (s: string) => /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(s);

const TEMPLATES: Record<"reply" | "notice", Reply> = {
  reply: {
    subject: "We have your message",
    text: "Dear {name},\n\nThank you for writing to Afri Ventures. Your message has reached our {team} team, and we will answer you by email.\n\nYour reference: {number}\n\nAfri Ventures\nTouching Lives Across Africa",
  },
  notice: { subject: "Website enquiry {number}: {team}", text: "{details}\n\n{message}\n\nOpen it: {link}" },
};

export async function template(name: keyof typeof TEMPLATES): Promise<Reply> {
  return (await readSetting<Reply>(name)) ?? TEMPLATES[name];
}

/** How long CVs are kept, in months. */
export async function cvMonths(): Promise<number> {
  if (!hasDatabase()) return 12;
  try {
    return (await readSetting<number>("cv_months")) ?? 12;
  } catch {
    return 12;
  }
}

/** The name the assistant goes by, set in the admin. */
export async function assistantName(): Promise<string> {
  if (!hasDatabase()) return "Chanrai";
  try {
    return (await readSetting<{ name?: string }>("assistant"))?.name || "Chanrai";
  } catch {
    return "Chanrai";
  }
}
