"use server";
import { allow, visitor } from "@/server/limit";
import { checkCv, receive } from "@/server/enquiries";
import { teams } from "@/server/settings";

export type Sent = { ok?: true; error?: "check" | "cv" | "busy" | "failed" } | null;

const CV_TEAM = "careers";

export async function sendEnquiry(_: Sent, data: FormData): Promise<Sent> {
  const field = (name: string, most: number) => String(data.get(name) ?? "").trim().slice(0, most);
  const shown = Number(data.get("shown"));
  // A machine is told all is well, and nothing is kept.
  if (field("website", 100) || !shown || Date.now() - shown < 3000) return { ok: true };
  const e = { team: field("team", 40), name: field("name", 120).replace(/[\r\n]+/g, " "), email: field("email", 200), phone: field("phone", 40), company: field("company", 160), country: field("country", 60), message: field("message", 4000) };
  if (!(await teams()).some((t) => t.id === e.team) || !e.name || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(e.email) || e.message.length < 10) return { error: "check" };
  try {
    if (!(await allow("enquiry", await visitor(), 5, 60))) return { error: "busy" };
    const file = data.get("cv");
    let cv = null;
    if (e.team === CV_TEAM && file instanceof File && file.size) {
      const bytes = Buffer.from(await file.arrayBuffer());
      // The name is only a label: folders and odd characters are dropped.
      const name = file.name.replace(/[^\w. ()-]+/g, "_").slice(-100);
      if (!checkCv(name, bytes)) return { error: "cv" };
      cv = { name, bytes };
    }
    await receive(e, cv);
    return { ok: true };
  } catch (error) {
    console.error("An enquiry could not be saved:", (error as Error).message);
    return { error: "failed" };
  }
}
