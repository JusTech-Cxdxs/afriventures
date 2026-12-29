import "server-only";
import { getContent } from "@/content";
import { hasDatabase, query } from "./db";

export type MailSettings = { host: string; port: number; secure: boolean; user: string; password: string; from: string };
export type Contacts = { fallback: string; teams: Record<string, { email: string; phone: string; address: string }> };
export type Reply = { subject: string; text: string };

export async function readSetting<T>(key: string): Promise<T | null> {
  const [row] = await query<{ value: T }>("select value from settings where key = $1", [key]);
  return row?.value ?? null;
}

export const writeSetting = (key: string, value: unknown) =>
  query("insert into settings (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [key, JSON.stringify(value)]);

/** The people an enquiry can be sent to, as the contact page names them. */
export const teams = async () => (await getContent("en")).contactPage.teams;

export async function contacts(): Promise<Contacts> {
  return (await readSetting<Contacts>("contacts")) ?? { fallback: (await getContent("en")).company.email, teams: {} };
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

export async function reply(): Promise<Reply> {
  return (
    (await readSetting<Reply>("reply")) ?? {
      subject: "We have your message",
      text: "Dear {name},\n\nThank you for writing to Afri Ventures. Your message has reached our {team} team, and we will answer you by email.\n\nAfri Ventures\nTouching Lives Across Africa",
    }
  );
}
