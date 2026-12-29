import "server-only";
import { query } from "./db";
import { send } from "./mail";
import { contacts, reply, teams } from "./settings";

export type Enquiry = { team: string; name: string; email: string; phone: string; company: string; message: string };

/** Saved first, then sent: an enquiry is never lost because an email failed. */
export async function receive(e: Enquiry) {
  const [{ id }] = await query<{ id: number }>("insert into enquiries (team, name, email, phone, company, message) values ($1, $2, $3, $4, $5, $6) returning id", [e.team, e.name, e.email, e.phone, e.company, e.message]);
  const who = (await teams()).find((t) => t.id === e.team)!.who;
  try {
    const list = await contacts();
    await send({
      to: list.teams[e.team]?.email || list.fallback,
      replyTo: e.email,
      subject: `Website enquiry ${id}: ${who}`,
      text: `Name: ${e.name}\nEmail: ${e.email}${e.phone ? `\nPhone: ${e.phone}` : ""}${e.company ? `\nCompany: ${e.company}` : ""}\n\n${e.message}`,
    });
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
}
