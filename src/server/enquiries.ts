import "server-only";
import { CV_MOST } from "@/lib/cv";
import { query } from "./db";
import { send } from "./mail";
import { reply, teamAddress, teams } from "./settings";

export type Enquiry = { team: string; kind: string; business: string; position: string; chat?: string; name: string; email: string; phone: string; company: string; country: string; message: string };
export type Cv = { name: string; bytes: Buffer } | null;

/** A CV is taken only if its first bytes say it is a PDF or a Word file, whatever it is called. */
export function checkCv(name: string, b: Buffer): boolean {
  if (b.length > CV_MOST) return false;
  if (b.toString("ascii", 0, 5) === "%PDF-") return /\.pdf$/i.test(name);
  if (b.subarray(0, 4).equals(Buffer.from([0xd0, 0xcf, 0x11, 0xe0]))) return /\.doc$/i.test(name);
  return b.toString("ascii", 0, 2) === "PK" && b.includes("word/document.xml") && /\.docx$/i.test(name);
}

/** Saved first, then sent: an enquiry is never lost because an email failed. */
export async function receive(e: Enquiry, cv: Cv): Promise<number> {
  const [{ id }] = await query<{ id: number }>(
    "insert into enquiries (team, name, email, phone, company, country, message, cv, cv_name, kind, business, position, chat) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13) returning id",
    [e.team, e.name, e.email, e.phone, e.company, e.country, e.message, cv?.bytes ?? null, cv?.name ?? "", e.kind, e.business, e.position, e.chat ?? ""],
  );
  const who = (await teams()).find((t) => t.id === e.team)!.who;
  try {
    const to = await teamAddress(e.team);
    if (!to) throw new Error("no test address is set yet");
    const details = [["Name", e.name], ["Email", e.email], ["Phone", e.phone], ["Company", e.company], ["Country", e.country]].filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`);
    await send({ to, replyTo: e.email, subject: `Website enquiry ${id}: ${who}`, text: `${details.join("\n")}\n\n${e.message}`, attachments: cv ? [{ filename: cv.name, content: cv.bytes }] : undefined });
    await query("update enquiries set delivered = true where id = $1", [id]);
  } catch (error) {
    console.error(`Enquiry ${id} is saved but was not emailed:`, (error as Error).message);
  }
  try {
    const auto = await reply();
    const fill = (s: string) => s.replaceAll("{name}", e.name).replaceAll("{team}", who);
    await send({ to: e.email, subject: fill(auto.subject), text: fill(auto.text) });
  } catch {
    // The visitor still sees that the message was received.
  }
  return id;
}
