import "server-only";
import Anthropic from "@anthropic-ai/sdk";

/** The one connection to Claude, through Anthropic's Messages API. The key never leaves the server. */
export const models = () => ({ main: process.env.ENYO_LLM_MODEL || "claude-sonnet-5-6", fast: process.env.ENYO_LLM_FAST_MODEL || "claude-haiku-5-5" });
export const hasKey = () => Boolean(process.env.ENYO_LLM_API_KEY);
const client = () => new Anthropic({ apiKey: process.env.ENYO_LLM_API_KEY, timeout: 25_000, maxRetries: 1 });

export type Tool = Anthropic.Tool;
export type Turn = { role: "user" | "assistant"; content: string };
/** What a tool gives back. `last` means nothing more needs to be said after it. */
export type ToolResult = { result: string; last?: boolean };

export type Ask = {
  /** Try the fast model first; the other one is tried if it fails. */
  quick: boolean;
  /** Fixed instructions and site content, which are cached, then what belongs to this question. */
  system: { fixed: string; now: string };
  messages: Turn[];
  tools: Tool[];
  run: (name: string, input: Record<string, unknown>) => Promise<ToolResult>;
  onText?: (text: string) => void;
  /** Words already sent are to be thrown away: the other model starts again. */
  onReset?: () => void;
  maxTokens: number;
};

/** The answer, or null when neither model could give one. */
export async function converse(ask: Ask): Promise<{ text: string; input: number; output: number } | null> {
  if (!hasKey()) return null;
  const { main, fast } = models();
  let input = 0;
  let output = 0;
  for (const model of ask.quick ? [fast, main] : [main, fast]) {
    const messages: Anthropic.MessageParam[] = [...ask.messages];
    let text = "";
    try {
      for (let step = 0; step < 4; step++) {
        const stream = client().messages.stream({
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
        let fresh = true;
        stream.on("text", (delta) => {
          const piece = fresh && text ? `\n\n${delta}` : delta;
          fresh = false;
          text += piece;
          ask.onText?.(piece);
        });
        const answer = await stream.finalMessage();
        input += answer.usage.input_tokens + (answer.usage.cache_read_input_tokens ?? 0) + (answer.usage.cache_creation_input_tokens ?? 0);
        output += answer.usage.output_tokens;
        if (answer.stop_reason === "refusal") throw new Error("refused");
        if (answer.stop_reason !== "tool_use") break;
        const calls = answer.content.filter((b) => b.type === "tool_use");
        const results: Anthropic.ToolResultBlockParam[] = [];
        let last = true;
        for (const call of calls) {
          const done = await ask.run(call.name, (call.input ?? {}) as Record<string, unknown>);
          last &&= Boolean(done.last);
          results.push({ type: "tool_result", tool_use_id: call.id, content: done.result });
        }
        if (last && text.trim()) break;
        messages.push({ role: "assistant", content: answer.content }, { role: "user", content: results });
      }
      if (text.trim()) return { text: text.trim(), input, output };
    } catch (error) {
      console.error(`Assistant: ${model} could not answer:`, error instanceof Anthropic.APIError ? `${error.status} ${error.type ?? ""}` : (error as Error).message);
    }
    if (text) ask.onReset?.();
  }
  return null;
}

/** Asks each model for one word and says in plain words what is wrong. */
export async function testConnection(): Promise<{ ok: boolean; lines: string[] }> {
  if (!hasKey()) return { ok: false, lines: ["No key is set. Add ENYO_LLM_API_KEY to the server settings, then deploy again. Until then the assistant works in its basic mode."] };
  const lines: string[] = [];
  let ok = true;
  const { main, fast } = models();
  for (const [label, model] of [["Main model", main], ["Quick model", fast]]) {
    try {
      await client().messages.create({ model, max_tokens: 64, output_config: { effort: "low" }, messages: [{ role: "user", content: "Answer with the word: ready" }] });
      lines.push(`${label} (${model}): working.`);
    } catch (error) {
      ok = false;
      lines.push(`${label} (${model}): ${plainly(error)}`);
    }
  }
  return { ok, lines };
}

function plainly(error: unknown) {
  if (error instanceof Anthropic.AuthenticationError) return "the key was refused. Check that it was copied whole and is still active.";
  if (error instanceof Anthropic.PermissionDeniedError) return "the key is not allowed to use this.";
  if (error instanceof Anthropic.NotFoundError) return "the service does not know this model. Check its name in the server settings.";
  if (error instanceof Anthropic.RateLimitError) return "too many requests just now. Try again in a minute.";
  if (error instanceof Anthropic.APIConnectionError) return "the service could not be reached from the server.";
  if (error instanceof Anthropic.APIError && /credit|billing/i.test(error.message)) return "the account has no credit left. Add credit where the key was made.";
  if (error instanceof Anthropic.APIError) return `the service answered with an error (${error.status}).`;
  return "it could not be tried.";
}
