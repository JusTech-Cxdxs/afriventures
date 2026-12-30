import "server-only";
import { hasDatabase, query } from "../db";
import { readSetting, writeSetting } from "../settings";

export type Assistant = {
  on: boolean;
  name: string;
  /** {name} is replaced by the name above. */
  greeting: string;
  suggestions: string[];
  tone: string;
  knowledge: string;
  /** Messages one visitor may send in a day. */
  perVisitor: number;
  /** Answers from the service in a month, after which the basic mode takes over. */
  perMonth: number;
  keepDays: number;
};

export const DEFAULTS: Assistant = {
  on: true,
  name: "Chanrai",
  greeting: "Hello, I am {name}, the AI assistant of Afri Ventures. How can I help you?",
  suggestions: ["What does Afri Ventures do?", "How can I buy or distribute your products?", "I want to supply or farm with you", "Are there job openings?"],
  tone: "Warm, clear and brief. Plain words.",
  knowledge: "",
  perVisitor: 40,
  perMonth: 3000,
  keepDays: 30,
};

export async function assistant(): Promise<Assistant> {
  if (!hasDatabase()) return DEFAULTS;
  try {
    return { ...DEFAULTS, ...(await readSetting<Partial<Assistant>>("assistant")) };
  } catch {
    return DEFAULTS;
  }
}

export const saveAssistant = (value: Assistant) => writeSetting("assistant", value);

const month = () => new Date().toISOString().slice(0, 7);

export async function usage() {
  const [row] = await query<{ answers: number; input: string; output: string }>("select answers, input, output from ai_usage where month = $1", [month()]);
  return { answers: row?.answers ?? 0, input: Number(row?.input ?? 0), output: Number(row?.output ?? 0) };
}

export const count = (input: number, output: number) =>
  query("insert into ai_usage (month, answers, input, output) values ($1, 1, $2, $3) on conflict (month) do update set answers = ai_usage.answers + 1, input = ai_usage.input + excluded.input, output = ai_usage.output + excluded.output", [month(), input, output]);

/** Conversations older than the period in the settings are deleted. */
export async function forgetOldChats() {
  const { keepDays } = await assistant();
  await query("delete from chats where updated_at < now() - make_interval(days => $1)", [keepDays]);
}
