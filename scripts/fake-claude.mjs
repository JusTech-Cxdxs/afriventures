// A stand-in for Anthropic's Messages API, for testing the assistant without a key or a cost.
//   node scripts/fake-claude.mjs            (listens on 4010, writes each request to FAKE_LOG)
// then start the site with ANTHROPIC_BASE_URL=http://127.0.0.1:4010 ENYO_LLM_API_KEY=local-test
import { appendFileSync } from "node:fs";
import { createServer } from "node:http";

const LOG = process.env.FAKE_LOG ?? "/tmp/fake-claude.log";
let n = 0;

createServer(async (req, res) => {
  let raw = "";
  for await (const piece of req) raw += piece;
  const body = JSON.parse(raw || "{}");
  appendFileSync(LOG, `${JSON.stringify(body)}\n`);
  const last = body.messages.at(-1).content;
  const asked = typeof last === "string" ? last : "";
  const results = Array.isArray(last) ? last.filter((b) => b.type === "tool_result").map((b) => b.content).join(" ") : "";
  if (req.headers["x-api-key"] !== "local-test" && req.headers.authorization !== "Bearer local-test") return fail(res, 401, "authentication_error", "invalid x-api-key");
  if (/break both/i.test(asked) || (/break quick/i.test(asked) && /haiku/.test(body.model))) return fail(res, 529, "overloaded_error", "Overloaded");

  const blocks = [];
  if (results) blocks.push({ text: /Reference number (\d+)/.test(results) ? `Sent. Your reference number is ${results.match(/number (\d+)/)[1]}.` : `Here is what I found: ${results.slice(0, 80)}` });
  else if (/please send it/i.test(asked))
    blocks.push({ tool: "save_enquiry", input: { kind: "buy", business: "agro-inputs", name: "Chidi Buyer", email: "chidi@example.com", phone: "+234 1", message: "Fertiliser for two farms, please." } });
  else if (/weather/i.test(asked)) blocks.push({ text: "I do not know that. The team can help on the [Contact page](/contact)." }, { tool: "cannot_answer", input: {} });
  else if (/list the enquiries/i.test(asked)) blocks.push({ tool: "list_enquiries", input: {} });
  else blocks.push({ text: "Afri Ventures works in farming, processing and mobility. See [Mobility Solutions](/mobility-solutions) and [a trap](javascript:alert(1))." });

  if (!body.stream) {
    res.writeHead(200, { "content-type": "application/json" });
    return res.end(JSON.stringify({ id: `msg_${++n}`, type: "message", role: "assistant", model: body.model, content: [{ type: "text", text: "ready" }], stop_reason: "end_turn", usage: { input_tokens: 5, output_tokens: 1 } }));
  }
  res.writeHead(200, { "content-type": "text/event-stream" });
  const send = (type, data) => res.write(`event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`);
  send("message_start", { message: { id: `msg_${++n}`, type: "message", role: "assistant", model: body.model, content: [], stop_reason: null, usage: { input_tokens: 100, output_tokens: 1, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 } } });
  blocks.forEach((b, index) => {
    if (b.text) {
      send("content_block_start", { index, content_block: { type: "text", text: "" } });
      for (const word of b.text.match(/\S+\s*/g)) send("content_block_delta", { index, delta: { type: "text_delta", text: word } });
    } else {
      send("content_block_start", { index, content_block: { type: "tool_use", id: `toolu_${++n}`, name: b.tool, input: {} } });
      send("content_block_delta", { index, delta: { type: "input_json_delta", partial_json: JSON.stringify(b.input) } });
    }
    send("content_block_stop", { index });
  });
  send("message_delta", { delta: { stop_reason: blocks.some((b) => b.tool) ? "tool_use" : "end_turn" }, usage: { output_tokens: 20 } });
  send("message_stop", {});
  res.end();
}).listen(4010);

function fail(res, status, type, message) {
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify({ type: "error", error: { type, message } }));
}
