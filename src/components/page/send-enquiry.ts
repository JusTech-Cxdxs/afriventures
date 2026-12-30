"use server";
import { query } from "@/server/db";
import { allow, visitor } from "@/server/limit";
import { checkCv, receive } from "@/server/enquiries";
import { BUSINESSES, KINDS, PARTS, teamFor } from "@/lib/kinds";
import { reference } from "@/lib/reference";
import { ELSEWHERE } from "@/lib/office";

export type Sent = { ok?: true; reference?: string; error?: "check" | "cv" | "busy" | "failed" } | null;


export async function sendEnquiry(_: Sent, data: FormData): Promise<Sent> {
  const field = (name: string, most: number) => String(data.get(name) ?? "").trim().slice(0, most);
  const shown = Number(data.get("shown"));
  // A machine is told all is well, and nothing is kept.
  if (field("website", 100) || !shown || Date.now() - shown < 3000) return { ok: true };
  const kind = KINDS.find((k) => k === field("kind", 20));
  const business = BUSINESSES.find((b) => b === field("business", 40)) ?? "";
  if (!kind) return { error: "check" };
  const part = business === "other-ventures" ? (PARTS.find((x) => x === field("part", 40)) ?? "") : "";
  const e = { team: teamFor(kind, business), kind, business, part, position: kind === "cv" ? field("position", 160) : "", name: field("name", 120).replace(/[\r\n]+/g, " "), email: field("email", 200), phone: field("phone", 40), company: field("company", 160), country: field("country", 60) === ELSEWHERE ? "Another country" : field("country", 60), message: field("message", 4000) };
  if (!e.name || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(e.email) || e.message.length < 10) return { error: "check" };
  if ((kind === "partnership" && (!e.company || !e.country)) || (kind === "cv" && !e.position)) return { error: "check" };
  try {
    if (!(await allow("enquiry", await visitor(), 5, 60))) return { error: "busy" };
    // A small CV comes with the message; a large one is already waiting in two pieces.
    const file = data.get("cv");
    const pieces = field("cvId", 32);
    let sent: { name: string; bytes: Buffer } | null = null;
    if (kind === "cv" && pieces) {
      const parts = await query<{ bytes: Buffer }>("delete from cv_parts where id = $1 returning part, bytes", [pieces]);
      if (parts.length !== 2) return { error: "failed" };
      const ordered = (parts as unknown as { part: number; bytes: Buffer }[]).sort((a, b) => a.part - b.part);
      sent = { name: field("cvName", 200), bytes: Buffer.concat(ordered.map((p) => p.bytes)) };
    } else if (kind === "cv" && file instanceof File && file.size) sent = { name: file.name, bytes: Buffer.from(await file.arrayBuffer()) };
    let cv = null;
    if (sent) {
      // The name is only a label: folders and odd characters are dropped.
      const name = sent.name.replace(/[^\w. ()-]+/g, "_").slice(-100);
      if (!checkCv(name, sent.bytes)) return { error: "cv" };
      cv = { name, bytes: sent.bytes };
    }
    return { ok: true, reference: reference(await receive(e, cv)) };
  } catch (error) {
    console.error("An enquiry could not be saved:", (error as Error).message);
    return { error: "failed" };
  }
}
