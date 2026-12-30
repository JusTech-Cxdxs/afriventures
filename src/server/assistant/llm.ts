import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { countModel } from "./settings";

/**
 * The one connection to the model service, chosen by the server settings alone, with the same names as
 * in EJO 100:
 *   ENYO_LLM_BASE_URL         an OpenAI-compatible service, such as https://api.groq.com/openai/v1.
 *                             Empty: Claude, through Anthropic's Messages API.
 *   ENYO_LLM_API_KEY          its key
 *   ENYO_LLM_MODEL            the main model
 *   ENYO_LLM_FAST_MODEL       the model for usual questions
 *   ENYO_LLM_FALLBACK_MODELS  more to try, separated by commas; "off" for none
 * Keys never leave the server.
 */
const env = (name: string) => (process.env[name] ?? "").trim().replace(/^["']|["']$/g, "");

export function config() {
  const base = env("ENYO_LLM_BASE_URL").replace(/\/+$/, "");
  const groq = /groq\.com/i.test(base);
  const main = env("ENYO_LLM_MODEL") || (!base ? "claude-sonnet-5-6" : groq ? "openai/gpt-oss-120b" : "");
  const fast = env("ENYO_LLM_FAST_MODEL") || (!base ? "claude-haiku-5-5" : groq ? "openai/gpt-oss-20b" : main);
  const listed = env("ENYO_LLM_FALLBACK_MODELS");
  const fallbacks = /^(off|none)$/i.test(listed) ? [] : listed ? listed.split(",").map((m) => m.trim()).filter(Boolean) : groq ? ["qwen/qwen3.8-27b"] : [];
  const key = env("ENYO_LLM_API_KEY");
  const local = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?/.test(base);
  return { base, key, main, fast, fallbacks, ready: Boolean(main && (key || local)), name: !base ? "Claude" : groq ? "Groq" : "OpenAI-compatible service" };
}

export type Tool = { name: string; description: string; input_schema: { type: "object"; properties: Record<string, unknown>; required?: string[] } };
export type Turn = { role: "user" | "assistant"; content: string };
/** What a tool gives back. `last` means nothing more needs to be said after it. */
export type ToolResult = { result: string; last?: boolean };

export type Ask = {
  /** Start with the fast model; the others are tried if it cannot answer. */
  quick: boolean;
  /** Instructions and facts that seldom change, then what belongs to this question. */
  system: { fixed: string; now: string };
  messages: Turn[];
  tools: Tool[];
  run: (name: string, input: Record<string, unknown>) => Promise<ToolResult>;
  onText?: (text: string) => void;
  /** Words already sent are to be thrown away: another model starts again. */
  onReset?: () => void;
  maxTokens: number;
};

/** A model that said "too many", and until when to leave it alone. */
const resting = new Map<string, number>();

class Refused extends Error {
  constructor(public status: number, public detail: string, public wait = 0) {
    super(`${status} ${detail}`);
  }
}

type Call = { id: string; name: string; input: Record<string, unknown> };
type Step = { text: string; calls: Call[]; input: number; output: number };

/** The answer, or null when no model could give one. */
export async function converse(ask: Ask): Promise<{ text: string; input: number; output: number; model: string } | null> {
  const c = config();
  if (!c.ready) return null;
  const chain = [...new Set([...(ask.quick ? [c.fast, c.main] : [c.main, c.fast]), ...c.fallbacks])];
  const rested = chain.filter((m) => (resting.get(m) ?? 0) <= Date.now());
  for (const model of rested.length ? rested : chain.slice(0, 1)) {
    let text = "";
    let input = 0;
    let output = 0;
    let requests = 0;
    const show = (piece: string) => {
      text += piece;
      ask.onText?.(piece);
    };
    try {
      const talk = c.base ? openAi(c, model, ask) : claude(c, model, ask);
      for (let step = 0; step < 3; step++) {
        requests++;
        let fresh = true;
        const answer: Step = await talk.say((delta) => {
          show(fresh && text ? `\n\n${delta}` : delta);
          fresh = false;
        });
        input += answer.input;
        output += answer.output;
        if (!answer.calls.length) break;
        const results = [];
        let last = true;
        for (const call of answer.calls) {
          const done = await ask.run(call.name, call.input);
          last &&= Boolean(done.last);
          results.push({ id: call.id, result: done.result });
        }
        if (last && text.trim()) break;
        talk.tell(results);
      }
      await countModel(model, { requests, input, output });
      if (text.trim()) return { text: text.trim(), input, output, model };
    } catch (error) {
      const busy = error instanceof Refused ? error.status === 429 : error instanceof Anthropic.RateLimitError;
      // How long the service asks to be left alone. It is asked again within a quarter of an hour whatever it says.
      const wait = Math.max(error instanceof Refused ? error.wait : error instanceof Anthropic.APIError ? Number(error.headers?.get("retry-after")) * 1000 || 0 : 0, 5_000);
      if (busy) resting.set(model, Date.now() + Math.min(wait === 5_000 ? 30_000 : wait, 900_000));
      await countModel(model, { requests, input, output, limited: busy ? 1 : 0, until: busy && wait > 60_000 ? new Date(Date.now() + wait) : undefined });
      console.error(`Assistant: ${model} could not answer:`, error instanceof Anthropic.APIError ? `${error.status} ${error.type ?? ""}` : (error as Error).message.slice(0, 200));
    }
    if (text) ask.onReset?.();
  }
  return null;
}

/* Claude, through the Messages API. */
function claude(c: ReturnType<typeof config>, model: string, ask: Ask) {
  const client = new Anthropic({ apiKey: c.key, timeout: 25_000, maxRetries: 1 });
  const messages: Anthropic.MessageParam[] = [...ask.messages];
  let said: Anthropic.ContentBlock[] = [];
  return {
    async say(onText: (t: string) => void): Promise<Step> {
      const stream = client.messages.stream({
        model,
        max_tokens: ask.maxTokens,
        output_config: { effort: "low" },
        system: [
          { type: "text", text: ask.system.fixed, cache_control: { type: "ephemeral" } },
          { type: "text", text: ask.system.now },
        ],
        tools: ask.tools,
        messages,
      });
      stream.on("text", onText);
      const answer = await stream.finalMessage();
      if (answer.stop_reason === "refusal") throw new Error("refused");
      said = answer.content;
      const u = answer.usage;
      return {
        text: "",
        calls: answer.stop_reason === "tool_use" ? answer.content.filter((b) => b.type === "tool_use").map((b) => ({ id: b.id, name: b.name, input: (b.input ?? {}) as Record<string, unknown> })) : [],
        input: u.input_tokens + (u.cache_read_input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0),
        output: u.output_tokens,
      };
    },
    tell(results: { id: string; result: string }[]) {
      messages.push({ role: "assistant", content: said }, { role: "user", content: results.map((r) => ({ type: "tool_result" as const, tool_use_id: r.id, content: r.result })) });
    },
  };
}

/* Any OpenAI-compatible service. */
type Wire = { role: string; content: string | null; tool_calls?: { id: string; type: "function"; function: { name: string; arguments: string } }[]; tool_call_id?: string };

/** Thinking that some models put in their answer is never shown. */
function quietly(emit: (t: string) => void) {
  let held = "";
  let open = true;
  return (piece: string) => {
    if (!open) return emit(piece);
    held = (held + piece).trimStart();
    if ("<think>".startsWith(held.slice(0, 7))) {
      const end = held.indexOf("</think>");
      if (end < 0) return;
      held = held.slice(end + 8).trimStart();
    }
    open = false;
    if (held) emit(held);
  };
}

async function post(c: ReturnType<typeof config>, body: Record<string, unknown>) {
  for (let again = 0; ; again++) {
    const response = await fetch(`${c.base}/chat/completions`, {
      method: "POST",
      headers: { "content-type": "application/json", ...(c.key ? { authorization: `Bearer ${c.key}` } : {}) },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(25_000),
    });
    if (response.ok) return response;
    const raw = (await response.text().catch(() => "")).slice(0, 2000);
    const detail = (/"message"\s*:\s*"([^"]{0,200})/.exec(raw)?.[1] ?? raw.slice(0, 200)).replace(/\b(gsk|sk)[-_][\w-]{8,}/g, "[key]");
    // A model that does not take a setting is asked again without it; a badly formed tool call gets one more try.
    if (response.status === 400 && !again && (/reasoning/i.test(detail) || /tool_use_failed/.test(raw))) {
      delete body.reasoning_effort;
      delete body.include_reasoning;
      continue;
    }
    throw new Refused(response.status, detail, Number(response.headers.get("retry-after")) * 1000 || 0);
  }
}

function openAi(c: ReturnType<typeof config>, model: string, ask: Ask) {
  const messages: Wire[] = [{ role: "system", content: `${ask.system.fixed}\n\n${ask.system.now}` }, ...ask.messages];
  let said: Wire;
  const thinking = /gpt-oss/.test(model) ? { reasoning_effort: "low", include_reasoning: false } : /qwen/.test(model) ? { reasoning_effort: "none" } : {};
  return {
    async say(onText: (t: string) => void): Promise<Step> {
      const response = await post(c, {
        model,
        messages,
        ...(ask.tools.length ? { tools: ask.tools.map((t) => ({ type: "function", function: { name: t.name, description: t.description, parameters: t.input_schema } })), tool_choice: "auto" } : {}),
        max_tokens: ask.maxTokens,
        temperature: 0.4,
        stream: true,
        stream_options: { include_usage: true },
        ...thinking,
      });
      const emit = quietly(onText);
      let content = "";
      let input = 0;
      let output = 0;
      const calls: { id: string; name: string; args: string }[] = [];
      const reader = response.body!.pipeThrough(new TextDecoderStream()).getReader();
      let rest = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        const lines = (rest + value).split("\n");
        rest = lines.pop()!;
        for (const line of lines) {
          const data = line.startsWith("data:") ? line.slice(5).trim() : "";
          if (!data || data === "[DONE]") continue;
          const part = JSON.parse(data);
          if (part.error) throw new Refused(Number(part.error.status_code) || 500, String(part.error.message ?? "").slice(0, 200));
          const delta = part.choices?.[0]?.delta;
          if (delta?.content) {
            content += delta.content;
            emit(delta.content);
          }
          for (const t of delta?.tool_calls ?? []) {
            const call = (calls[t.index ?? 0] ??= { id: t.id ?? `call_${t.index ?? 0}`, name: "", args: "" });
            call.name += t.function?.name ?? "";
            call.args += t.function?.arguments ?? "";
          }
          const usage = part.usage ?? part.x_groq?.usage;
          if (usage) [input, output] = [usage.prompt_tokens ?? input, usage.completion_tokens ?? output];
        }
      }
      const wanted = calls.filter((t) => t?.name);
      said = { role: "assistant", content: content || null, tool_calls: wanted.length ? wanted.map((t) => ({ id: t.id, type: "function", function: { name: t.name, arguments: t.args || "{}" } })) : undefined };
      return {
        text: "",
        calls: wanted.map((t) => {
          let parsed: Record<string, unknown> = {};
          try {
            parsed = JSON.parse(t.args || "{}");
          } catch {}
          return { id: t.id, name: t.name, input: parsed ?? {} };
        }),
        input,
        output,
      };
    },
    tell(results: { id: string; result: string }[]) {
      messages.push(said, ...results.map((r) => ({ role: "tool", content: r.result, tool_call_id: r.id })));
    },
  };
}

/** Asks each model for one word and says in plain words what is wrong. */
export async function testConnection(): Promise<{ ok: boolean; lines: string[] }> {
  const c = config();
  if (!c.ready) return { ok: false, lines: [c.base && !c.main ? "Name the model in ENYO_LLM_MODEL on the server, then deploy again." : "No key is set. Add ENYO_LLM_API_KEY to the server settings, then deploy again. Until then the assistant works in its basic mode."] };
  const lines = [`Service: ${c.name}.`];
  let ok = true;
  const all = [["Main model", c.main], ["Quick model", c.fast], ...c.fallbacks.map((m) => ["Fallback model", m])];
  for (const [label, model] of all.filter((x, i) => all.findIndex((y) => y[1] === x[1]) === i)) {
    try {
      const talk = c.base ? openAi : claude;
      await talk(c, model, { quick: false, system: { fixed: "Answer in one word.", now: "" }, messages: [{ role: "user", content: "Answer with the word: ready" }], tools: [], run: async () => ({ result: "" }), maxTokens: 64 }).say(() => {});
      await countModel(model, { requests: 1, input: 0, output: 0 });
      lines.push(`${label} (${model}): working.`);
    } catch (error) {
      ok = false;
      lines.push(`${label} (${model}): ${plainly(error)}`);
    }
  }
  return { ok, lines };
}

function plainly(error: unknown) {
  const status = error instanceof Refused ? error.status : error instanceof Anthropic.APIError ? error.status : 0;
  const message = (error as Error).message ?? "";
  if (/credit|billing/i.test(message)) return "the account has no credit left. Add credit where the key was made.";
  if (status === 401) return "the key was refused. Check that it was copied whole and is still active.";
  if (status === 403) return "the key is not allowed to use this.";
  if (status === 404) return "the service does not know this model or address. Check the server settings.";
  if (status === 429) return "its limit is reached for now. It will answer again when the limit resets.";
  if (status) return `the service answered with an error (${status}).`;
  return "the service could not be reached from the server.";
}
