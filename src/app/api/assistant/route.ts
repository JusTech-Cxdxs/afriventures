import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { hasDatabase, query } from "@/server/db";
import { allow, visitor } from "@/server/limit";
import { connectionCountry } from "@/server/place";
import { assistant, forgetOldChats } from "@/server/assistant/settings";
import { answer, takeEnquiry } from "@/server/assistant/visitor";
import type { Turn } from "@/server/assistant/llm";

export const maxDuration = 60;

// The conversation is tied to a cookie that scripts cannot read, so its number alone opens nothing.
const COOKIE = "av_chat";

async function chatId(page: string) {
  const jar = await cookies();
  const id = jar.get(COOKIE)?.value ?? "";
  if (/^[0-9a-f-]{36}$/.test(id) && (await query("select 1 from chats where id = $1", [id])).length) return id;
  await forgetOldChats();
  const fresh = randomUUID();
  await query("insert into chats (id, page) values ($1, $2)", [fresh, page]);
  jar.set(COOKIE, fresh, { path: "/api/assistant", httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", maxAge: 86_400 });
  return fresh;
}

const BUSY = "You have sent many messages. Please wait a while, or write to us from the Contact page.";

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || new URL(origin).host !== host) return Response.json({ reply: "" }, { status: 403 });
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return Response.json({ reply: "" }, { status: 400 });
  // Whatever goes wrong, the visitor gets a kind answer and never an error.
  const sorry = () => Response.json({ reply: "I cannot answer just now. Please write to us from the [Contact page](/contact)." });
  try {
    const settings = await assistant();
    if (!settings.on) return sorry();
    if (!hasDatabase()) return sorry();
    const page = typeof body.page === "string" && /^\/[a-z0-9/_-]{0,120}$/i.test(body.page) ? body.page : "/";
    const who = await visitor();

    if (body.action === "message") {
      const message = String(body.message ?? "").trim().slice(0, 1500);
      if (!message) return Response.json({ reply: "" }, { status: 400 });
      if (!(await allow("chat", who, 12, 5)) || !(await allow("chat-day", who, settings.perVisitor, 1440))) return Response.json({ reply: BUSY });
      const id = await chatId(page);
      const [{ id: asked }] = await query<{ id: number }>("insert into chat_messages (chat_id, role, content) values ($1, 'user', $2) returning id", [id, message]);
      const history = (await query<Turn>("select role, content from chat_messages where chat_id = $1 order by id desc limit 14", [id])).reverse();
      while (history[0]?.role === "assistant") history.shift();

      // Words are sent on as they arrive, one small object to a line.
      const encoder = new TextEncoder();
      const stream = new ReadableStream({
        async start(controller) {
          const send = (value: object) => {
            try {
              controller.enqueue(encoder.encode(`${JSON.stringify(value)}\n`));
            } catch {
              // The visitor closed the page; the answer is still kept.
            }
          };
          try {
            const reply = await answer({ chatId: id, settings, history, page, country: String(body.country ?? "").slice(0, 60) || connectionCountry(request.headers), onText: (t) => send({ t }), onReset: () => send({ reset: true }) });
            await query("insert into chat_messages (chat_id, role, content) values ($1, 'assistant', $2)", [id, reply.text]);
            if (reply.unanswered) await query("update chat_messages set unanswered = true where id = $1", [asked]);
            await query("update chats set updated_at = now() where id = $1", [id]);
            send({ done: true, reply: reply.text, basic: reply.basic });
          } catch (error) {
            console.error("Assistant:", (error as Error).message);
            send({ done: true, reply: "I cannot answer just now. Please write to us from the [Contact page](/contact).", basic: true });
          }
          controller.close();
        },
      });
      return new Response(stream, { headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store" } });
    }

    // The short form of the basic mode.
    if (body.action === "leave") {
      const id = await chatId(page);
      const saved = await takeEnquiry(id, settings.name, { kind: "other", name: body.name, email: body.email, message: body.message });
      if ("error" in saved) return Response.json({ reply: saved.error.startsWith("Too many") ? BUSY : saved.error, failed: true });
      const reply = `Thank you. Your message is sent, your reference is ${saved.reference}. Our team will answer by email.`;
      await query("insert into chat_messages (chat_id, role, content) values ($1, 'assistant', $2)", [id, reply]);
      return Response.json({ reply });
    }
    return Response.json({ reply: "" }, { status: 400 });
  } catch (error) {
    console.error("Assistant:", (error as Error).message);
    return sorry();
  }
}
