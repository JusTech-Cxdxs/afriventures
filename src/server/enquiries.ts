import "server-only";
import { CV_MOST } from "@/lib/cv";
import { fill, letter } from "@/lib/letter";
import { siteUrl } from "@/lib/site-url";
import { query } from "./db";
import { send } from "./mail";
import { assistantName, teamAddress, teams, template } from "./settings";

export type Enquiry = { team: string; kind: string; business: string; position: string; chat?: string; name: string; email: string; phone: string; company: string; country: string; message: string };
export type Cv = { name: string; bytes: Buffer } | null;

/** A CV is taken only if its first bytes say it is a PDF or a Word file, whatever it is called. */
export function checkCv(name: string, b: Buffer): boolean {
  if (b.length > CV_MOST) return false;
  if (b.toString("ascii", 0, 5) === "%PDF-") return /\.pdf$/i.test(name);
  if (b.subarray(0, 4).equals(Buffer.from([0xd0, 0xcf, 0x11, 0xe0]))) return /\.doc$/i.test(name);
  return b.toString("ascii", 0, 2) === "PK" && b.includes("word/document.xml") && /\.docx$/i.test(name);
}

/** Saved first, then sent: an enquiry is never lost because an email failed. Returns its number. */
export async function receive(e: Enquiry, cv: Cv): Promise<number> {
  const [{ id }] = await query<{ id: number }>(
    "insert into enquiries (team, name, email, phone, company, country, message, cv, cv_name, kind, business, position, chat) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13) returning id",
    [e.team, e.name, e.email, e.phone, e.company, e.country, e.message, cv?.bytes ?? null, cv?.name ?? "", e.kind, e.business, e.position, e.chat ?? ""],
  );
  const site = siteUrl().toString().replace(/\/$/, "");
  const who = (await teams()).find((t) => t.id === e.team)?.who ?? e.team;
  const details = [["Name", e.name], ["Email", e.email], ["Phone", e.phone], ["Company", e.company], ["Country", e.country], ["Position", e.position]].filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\n") + (e.chat ? `\nSent through: ${await assistantName()}, the AI assistant on the website` : "");
  const values = { name: e.name, team: who, number: String(id), details, message: e.message, link: `${site}/admin/enquiries/${id}` };
  const mail = async (name: "notice" | "reply", to: string, extra: object) => {
    const t = await template(name);
    const text = fill(t.text, values);
    await send({ to, subject: fill(t.subject, values).replace(/[\r\n]+/g, " "), text, html: letter(text, site), ...extra }, id);
  };
  try {
    await mail("notice", await teamAddress(e.team), { replyTo: e.email, attachments: cv ? [{ filename: cv.name, content: cv.bytes }] : undefined });
    await query("update enquiries set delivered = true where id = $1", [id]);
  } catch (error) {
    console.error(`Enquiry ${id} is saved but was not emailed:`, (error as Error).message);
  }
  try {
    await mail("reply", e.email, {});
  } catch {
    // The visitor still sees that the message was received.
  }
  return id;
}
