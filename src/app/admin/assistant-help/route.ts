import type { Turn } from "@/server/assistant/claude";
import { helpStaff } from "@/server/assistant/staff";
import { currentUser } from "@/server/auth";
import { allow } from "@/server/limit";

export const maxDuration = 60;

export async function POST(request: Request) {
  const user = await currentUser();
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!user || (origin && new URL(origin).host !== host)) return Response.json({ reply: "Please sign in again." }, { status: 401 });
  if (!(await allow("helper", String(user.id), 30, 10))) return Response.json({ reply: "That is a lot of questions at once. Please wait a few minutes." });
  const body = (await request.json().catch(() => null)) as { messages?: unknown } | null;
  const history: Turn[] = (Array.isArray(body?.messages) ? body.messages : [])
    .slice(-12)
    .map((m: { role?: string; text?: string }) => ({ role: m.role === "assistant" ? ("assistant" as const) : ("user" as const), content: String(m.text ?? "").slice(0, 6000) }))
    .filter((m) => m.content);
  while (history[0]?.role === "assistant") history.shift();
  if (history.at(-1)?.role !== "user") return Response.json({ reply: "Ask me something." }, { status: 400 });
  const { text } = await helpStaff(user, history);
  return Response.json({ reply: text });
}
