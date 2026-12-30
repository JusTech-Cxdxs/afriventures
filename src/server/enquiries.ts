import "server-only";
import { CV_MOST } from "@/lib/cv";
import { getContent } from "@/content";
import type { Kind } from "@/lib/kinds";
import { countryOf, officeOf } from "@/lib/office";
import { reference } from "@/lib/reference";
import { query } from "./db";
import { letter, site } from "./emails";
import { send } from "./mail";
import { assistantName, contacts, teamAddress, teams } from "./settings";

export type Enquiry = { team: string; kind: string; business: string; position: string; part?: string; chat?: string; name: string; email: string; phone: string; company: string; country: string; message: string };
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
    "insert into enquiries (team, name, email, phone, company, country, message, cv, cv_name, kind, business, position, chat, part) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14) returning id",
    [e.team, e.name, e.email, e.phone, e.company, e.country, e.message, cv?.bytes ?? null, cv?.name ?? "", e.kind, e.business, e.position, e.chat ?? "", e.part ?? ""],
  );
  const content = await getContent("en");
  const who = (await teams()).find((t) => t.id === e.team)?.who ?? e.team;
  const business = content.businessPages.find((p) => p.slug === (e.business === "mobility" ? "mobility-solutions" : e.business))?.title ?? "";
  const ref = reference(id);
  const partName = content.businessPages.flatMap((p) => (p.slug === "other-ventures" ? p.sections : [])).find((s) => s.id === e.part)?.title ?? "";
  const values = { name: e.name, team: who, reference: ref };
  const side = e.kind === "partnership" ? "Partnerships" : e.kind === "cv" ? "Careers" : business;
  const about = content.contactPage.form.kinds[e.kind as Kind] ?? "";
  try {
    const notice = await letter("notice", {
      values,
      side: side || who,
      tone: "notice",
      details: [["Kind", about], ["Business", business], ["Part", partName], ["Email", e.email], ["Phone", e.phone], ["Company", e.company], ["Country", e.country], ["Position", e.position], ["Sent through", e.chat ? `${await assistantName()}, the AI assistant` : ""], ["Reference", ref]],
      quote: e.message,
      link: `${site()}/admin/enquiries/${id}`,
    });
    await send({ to: await teamAddress(e.team), ...notice, replyTo: e.email, attachments: cv ? [{ filename: cv.name, content: cv.bytes }] : undefined }, id);
    await query("update enquiries set delivered = true where id = $1", [id]);
    // The office of the visitor's country too, where staff have switched it on. Before launch only the test address is used.
    const local = countryOf(content, e.country);
    const list = local?.enquiries ? await contacts() : null;
    if (local && list?.launched) await send({ to: officeOf(content, local).email, ...notice, replyTo: e.email, attachments: cv ? [{ filename: cv.name, content: cv.bytes }] : undefined }, id).catch(() => {});
  } catch (error) {
    console.error(`Enquiry ${id} is saved but was not emailed:`, (error as Error).message);
  }
  try {
    const kind = e.kind === "cv" ? "cv" : e.kind === "partnership" ? "partnership" : "received";
    const answer = await letter(kind, {
      values,
      side,
      business: e.business,
      part: e.part,
      country: e.country,
      reference: ref,
      details:
        kind === "cv"
          ? [["Position", e.position], ["File", cv?.name ?? ""], ["Received", new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "Africa/Lagos" }).format(new Date())]]
          : kind === "partnership"
            ? [["Company", e.company], ["Country", e.country], ["Business", business]]
            : [["About", about], ["Business", business], ["Your message", e.message]],
      link: kind === "cv" ? `${site()}/careers` : kind === "partnership" ? `${site()}/about` : `${site()}${e.business && business ? `/${e.business === "mobility" ? "mobility-solutions" : e.business}` : ""}`,
    });
    await send({ to: e.email, ...answer }, id);
  } catch {
    // The visitor still sees that the message was received.
  }
  return id;
}
