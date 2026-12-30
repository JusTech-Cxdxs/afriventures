"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Result } from "@/components/admin/ActionForm";
import { log, requireUser } from "@/server/auth";
import { testConnection } from "@/server/assistant/claude";
import { DEFAULTS, forgetOldChats, saveAssistant } from "@/server/assistant/settings";
import { query } from "@/server/db";

const field = (data: FormData, name: string, most = 200) => String(data.get(name) ?? "").trim().slice(0, most);
const whole = (data: FormData, name: string, low: number, high: number, usual: number) => {
  const n = Math.round(Number(field(data, name)));
  return Number.isFinite(n) && field(data, name) ? Math.min(high, Math.max(low, n)) : usual;
};

export async function saveSettings(_: Result, data: FormData): Promise<Result> {
  const user = await requireUser("assistant");
  const name = field(data, "name", 30);
  if (!name) return { error: "The assistant needs a name." };
  await saveAssistant({
    on: data.get("on") === "on",
    name,
    greeting: field(data, "greeting", 300) || DEFAULTS.greeting,
    suggestions: [0, 1, 2, 3].map((i) => field(data, `suggestion${i}`, 90) || DEFAULTS.suggestions[i]),
    tone: field(data, "tone", 200) || DEFAULTS.tone,
    knowledge: field(data, "knowledge", 6000),
    perVisitor: whole(data, "perVisitor", 1, 500, DEFAULTS.perVisitor),
    perMonth: whole(data, "perMonth", 0, 1_000_000, DEFAULTS.perMonth),
    keepDays: whole(data, "keepDays", 1, 365, DEFAULTS.keepDays),
  });
  await forgetOldChats();
  await log(user, "Changed the assistant's settings");
  revalidatePath("/", "layout");
  return { ok: "Saved. The website shows it at the next page load." };
}

export async function test(_: Result): Promise<Result> {
  await requireUser("assistant");
  const { ok, lines } = await testConnection();
  return ok ? { ok: lines.join(" ") } : { error: lines.join(" ") };
}

export async function deleteChat(data: FormData) {
  const user = await requireUser("assistant");
  await query("delete from chats where id = $1", [field(data, "id", 36)]);
  await log(user, "Deleted a conversation with the assistant");
  redirect("/admin/assistant?tab=conversations");
}
