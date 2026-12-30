"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Result } from "@/components/admin/ActionForm";
import { log, requireUser } from "@/server/auth";
import { testConnection } from "@/server/assistant/llm";
import { assistant, DEFAULTS, forgetOldChats, saveAssistant } from "@/server/assistant/settings";
import { answer } from "@/server/assistant/visitor";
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
    knowledge: field(data, "knowledge", 800),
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

export async function saveAnswer(_: Result, data: FormData): Promise<Result> {
  const user = await requireUser("assistant");
  const id = Number(field(data, "id")) || 0;
  const question = field(data, "question", 300);
  const reply = field(data, "answer", 1200);
  if (question.length < 2 || reply.length < 2) return { error: "Write both the question and the answer." };
  if (id) await query("update knowledge set question = $2, answer = $3, updated_at = now() where id = $1", [id, question, reply]);
  else {
    await query("insert into knowledge (question, answer) values ($1, $2)", [question, reply]);
    // The question has its answer now.
    await query("update chat_messages set unanswered = false where unanswered and content = $1", [question]);
  }
  await log(user, id ? "Changed an answer the assistant was taught" : "Taught the assistant an answer");
  revalidatePath("/admin/assistant");
  if (data.get("back")) redirect("/admin/assistant?tab=knowledge");
  return { ok: "Saved. The assistant knows it from now." };
}

export async function switchAnswer(data: FormData) {
  const user = await requireUser("assistant");
  await query("update knowledge set active = not active, updated_at = now() where id = $1", [Number(field(data, "id")) || 0]);
  await log(user, "Switched one of the assistant's answers on or off");
  revalidatePath("/admin/assistant");
}

export async function removeAnswer(data: FormData) {
  const user = await requireUser("assistant");
  await query("delete from knowledge where id = $1", [Number(field(data, "id")) || 0]);
  await log(user, "Deleted an answer the assistant was taught");
  revalidatePath("/admin/assistant");
}

/** A question tried from the admin: answered as a visitor would be, with nothing saved or sent. */
export async function tryQuestion(question: string): Promise<{ text: string; basic: boolean } | { error: string }> {
  await requireUser("assistant");
  const asked = question.trim().slice(0, 600);
  if (!asked) return { error: "Write a question first." };
  const reply = await answer({ chatId: "00000000-0000-0000-0000-000000000000", settings: await assistant(), history: [{ role: "user", content: asked }], page: "/", trial: true });
  return { text: reply.text, basic: reply.basic };
}
