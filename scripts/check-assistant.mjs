// The assistant, on the website and in the admin. Needs the stand-in (scripts/fake-claude.mjs), the site
// started with ANTHROPIC_BASE_URL=http://127.0.0.1:4010 ENYO_LLM_API_KEY=local-test, a LOCAL database with
// the first administrator set up, and:  DATABASE_URL=… FAKE_LOG=… SHOTS=/path/ node scripts/check-assistant.mjs
import { createRequire } from "node:module";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import pg from "pg";
const { chromium } = createRequire(import.meta.url)("playwright");

const SITE = process.env.SITE ?? "http://localhost:3100";
const URL_ = process.env.DATABASE_URL ?? "";
if (!/localhost|127\.0\.0\.1/.test(SITE) || !/localhost|127\.0\.0\.1/.test(URL_)) throw new Error("Local site and local database only.");
const LOG = process.env.FAKE_LOG ?? "/tmp/fake-claude.log";
const SHOTS = process.env.SHOTS ?? "/tmp/";
const db = new pg.Client({ connectionString: URL_ });
await db.connect();
const sql = async (q, v) => (await db.query(q, v)).rows;
const requests = () => (existsSync(LOG) ? readFileSync(LOG, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);

await sql("delete from chats");
await sql("delete from ai_usage");
await sql("delete from attempts");
await sql("delete from enquiries");
await sql("delete from settings where key = 'assistant'");
writeFileSync(LOG, "");

/** In the page: where the round button stands. */
const spot = () => {
  const b = document.querySelector("button[data-assistant]");
  if (!b) return "";
  const r = b.getBoundingClientRect();
  return `${Math.round(innerWidth - r.right)},${Math.round(innerHeight - r.bottom)}`;
};

const browser = await chromium.launch();
const results = [];
const errors = [];
function ok(name, pass, detail = "") {
  results.push(pass);
  console.log(`${pass ? "ok  " : "FAIL"} ${name}${pass || !detail ? "" : ` — ${detail}`}`);
}
async function person(options = {}) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...options });
  const page = await context.newPage();
  page.setDefaultTimeout(20_000);
  page.on("dialog", (d) => d.accept());
  page.on("pageerror", (e) => errors.push(`${page.url()}: ${e.message}`));
  page.on("response", (r) => r.status() >= 500 && errors.push(`${r.status()} ${r.url()}`));
  return { context, page };
}
const step = async (name, job) => {
  try {
    await job();
  } catch (error) {
    ok(name, false, error.message.split("\n").slice(0, 4).join(" / "));
  }
};
const lift = async (p) => {
  await p.waitForLoadState("networkidle");
  const notice = p.locator("[data-cookie-notice] button").nth(1);
  if (await notice.count()) await notice.click();
};
const win = (p) => p.locator("section[data-assistant]");
const launcher = (p) => p.locator("button[data-assistant]");
const openChat = async (p, path = "/") => {
  await p.goto(SITE + path);
  await lift(p);
  await launcher(p).click();
  const start = win(p).getByRole("button", { name: "Start chatting" });
  if (await start.count()) await start.click();
};
const say = async (p, text) => {
  await sql("delete from attempts where key like 'chat%'");
  const before = await win(p).locator("[class*=theirs]").count();
  await win(p).locator("textarea[placeholder]").fill(text);
  await win(p).locator("button[aria-label=Send]").click();
  await p.waitForFunction((n) => document.querySelectorAll("section[data-assistant] [class*=theirs]").length > n && !document.querySelector("section[data-assistant] [class*=wait]"), before);
  await p.waitForTimeout(500);
  return win(p).locator("[class*=theirs]").last();
};

const visitor = await person();
const v = visitor.page;
await step("window", async () => {
  await v.goto(`${SITE}/mobility-solutions`);
  await lift(v);
  await launcher(v).click();
  ok("it is called Chanrai, AI assistant", (await win(v).locator("header").innerText()).replace(/\s+/g, " ").includes("Chanrai AI assistant"));
  ok("before the first message it says it is AI and links the privacy notice", (await win(v).innerText()).includes("not a person") && (await win(v).locator("a[href='/privacy']").count()) === 1 && (await win(v).locator("textarea").count()) === 0);
  ok("it greets by the page being read", (await win(v).innerText()).includes("You are reading Mobility Solutions"));
  await v.screenshot({ path: `${SHOTS}assistant-start.png` });
  await win(v).getByRole("button", { name: "Start chatting" }).click();
  ok("four suggestions", (await win(v).locator("[class*=ideas] button").count()) === 4);
  await win(v).getByRole("tab", { name: "Contact" }).click();
  const contact = await win(v).innerText();
  ok("Contact tab, country unknown: the general email, no street address and no number", /africa@afriventures\.com/.test(contact) && !/Oshodi|WhatsApp|456 7890/.test(contact) && /All our offices/.test(contact), contact);
  await win(v).getByRole("tab", { name: "Chat" }).click();
});
await step("answering", async () => {
  const reply = await say(v, "What do you do?");
  ok("it answers, with a link to the page", (await reply.locator("a[href='/mobility-solutions']").count()) === 1);
  ok("an unsafe address is never made a link", (await reply.locator("a[href^='javascript']").count()) === 0);
  const r = requests()[0];
  ok("the quick model takes a usual question", r.model === "claude-haiku-5-5", r.model);
  ok("fixed instructions and site content are cached", r.system[0].cache_control?.type === "ephemeral" && r.system[0].text.includes("FACTS") && r.system[0].text.includes("Mobility Solutions"));
  ok("streaming, short answers, its three tools", r.stream === true && r.max_tokens <= 2000 && r.output_config?.effort === "low" && r.tools.map((t) => t.name).join() === "search_site,save_enquiry,cannot_answer");
  await v.screenshot({ path: `${SHOTS}assistant-desk.png` });
});
await step("failing over", async () => {
  writeFileSync(LOG, "");
  const reply = await say(v, "break quick");
  ok("if one model fails the other answers", requests().some((r) => r.model === "claude-sonnet-5-6") && (await reply.innerText()).includes("Afri Ventures works"));
});
await step("enquiry", async () => {
  const reply = await say(v, "Yes, please send it");
  const [e] = await sql("select id, kind, business, team, chat, email, delivered from enquiries");
  ok("an enquiry taken in the chat is in Enquiries, to the right team, with the conversation", e?.kind === "buy" && e.team === "agro-inputs" && e.chat.includes("What do you do?"), JSON.stringify(e)?.slice(0, 200));
  ok("and the visitor gets its reference number", (await reply.innerText()).includes(`AV-${new Date().getFullYear()}-${String(e.id).padStart(4, "0")}`));
});
await step("unknown", async () => {
  await say(v, "What is the weather?");
  ok("what it cannot answer is recorded", (await sql("select content from chat_messages where unanswered"))[0]?.content === "What is the weather?");
});
await step("service down", async () => {
  const reply = await say(v, "break both about fertiliser");
  const text = await reply.innerText();
  ok("with the service down it finds a page and shows no error", /This may help|Have a look|Here is what I have|fertiliser|farm/i.test(text) && !/error|overload/i.test(text), text.slice(0, 120));
  await win(v).getByRole("button", { name: "Leave a message" }).click();
  await win(v).locator("form [name=name]").fill("Amaka Visitor");
  await win(v).locator("form [name=email]").fill("amaka@example.com");
  await win(v).locator("form [name=message]").fill("Please call me about seed.");
  await win(v).getByRole("button", { name: "Send message" }).click();
  await win(v).getByText("your reference is", { exact: false }).last().waitFor();
  ok("and takes a message", (await sql("select 1 from enquiries where email = 'amaka@example.com'")).length === 1);
});
ok("the visitor never sees an AI company or model", !/anthropic|claude|sonnet|haiku|enyo/i.test((await win(v).innerText()) + (await (await visitor.context.request.get(SITE)).text()).replace(/href="[^"]*"|src="[^"]*"/g, "")));

/* The admin */
const admin = await person();
const a = admin.page;
await a.goto(`${SITE}/admin/sign-in`);
await a.fill("[name=email]", "ada@example.com");
await a.fill("[name=password]", "local-test-password-1");
await a.click("button[type=submit]");
await a.waitForURL(`${SITE}/admin`);
await step("admin settings", async () => {
  await a.goto(`${SITE}/admin/assistant`);
  await a.waitForLoadState("networkidle");
  ok("presented as the assistant on Enyo 1.0, with the month's use", (await a.locator("main").innerText()).includes("Enyo 1.0") && /This month:\s*\d+ of 3000/.test(await a.locator("main").innerText()));
  await a.getByRole("button", { name: "Test connection" }).click();
  await a.getByText("working", { exact: false }).waitFor();
  ok("Test connection tries both models and says so plainly", true);
  await a.screenshot({ path: `${SHOTS}assistant-settings.png`, fullPage: true });
  await a.fill("[name=name]", "Kora");
  await a.fill("[name=knowledge]", "The gate opens at seven.");
  await a.getByRole("button", { name: "Save", exact: true }).click();
  await a.getByText("Saved.", { exact: false }).waitFor();
  const fresh = await person();
  await openChat(fresh.page);
  ok("a new name shows on the site at the next load", (await win(fresh.page).locator("header").innerText()).includes("Kora") && (await win(fresh.page).innerText()).includes("I am Kora"));
  ok("and on the privacy page", (await (await fresh.context.request.get(`${SITE}/privacy`)).text()).includes("Kora is an AI assistant"));
  writeFileSync(LOG, "");
  await say(fresh.page, "Hello");
  ok("and extra knowledge reaches the assistant", requests()[0].system[0].text.includes("The gate opens at seven."));
  await fresh.context.close();
});
await step("conversations", async () => {
  await a.goto(`${SITE}/admin/assistant?tab=conversations`);
  ok("conversations are listed", (await a.locator("tbody tr").count()) === 2);
  await a.fill(".filters [name=q]", "weather");
  await a.click(".filters button");
  await a.waitForURL(/q=weather/);
  ok("and searched", (await a.locator("tbody tr").count()) === 1);
  await a.click("tbody th a");
  await a.locator(".card .tag", { hasText: "not answered" }).first().waitFor();
  ok("and read, with the unanswered question marked", true);
  await a.getByRole("button", { name: "Delete this conversation" }).click();
  await a.waitForURL(/tab=conversations/);
  ok("and deleted", (await sql("select 1 from chats")).length === 1);
  await a.goto(`${SITE}/admin/assistant?tab=unanswered`);
  await a.getByText("Nothing unanswered").waitFor();
  ok("unanswered questions have their list", true);
});
await step("knowledge", async () => {
  await sql("delete from knowledge");
  await a.goto(`${SITE}/admin/assistant?tab=knowledge`);
  await a.waitForLoadState("networkidle");
  await a.fill("[name=question]", "Do you have a visitor car park?");
  await a.fill("[name=answer]", "Yes, there is a car park beside the reception.");
  await a.getByRole("button", { name: "Add this answer" }).click();
  await a.getByText("knows it from now", { exact: false }).waitFor();
  await a.fill("[name=try]", "do you have visitor car park");
  await a.getByRole("button", { name: "Ask", exact: true }).click();
  await a.locator("[data-reply]").waitFor();
  ok("a taught question can be tried at once", (await sql("select 1 from knowledge where active")).length === 1);
  await a.screenshot({ path: `${SHOTS}knowledge.png`, fullPage: true });
});
await step("staff helper", async () => {
  writeFileSync(LOG, "");
  await a.goto(`${SITE}/admin`);
  await a.waitForLoadState("networkidle");
  await a.getByRole("button", { name: /^Open .*staff helper/ }).click();
  const panel = a.locator("aside[role=dialog]");
  await panel.locator("textarea").fill("Please list the enquiries");
  await panel.getByRole("button", { name: "Send" }).click();
  await panel.getByText("Here is what I found", { exact: false }).waitFor();
  const [first] = requests();
  ok("the staff helper uses the main model and only reading tools", first.model === "claude-sonnet-5-6" && first.tools.every((t) => /^(search_site|list_|read_)/.test(t.name)));
  await a.screenshot({ path: `${SHOTS}helper.png` });
});
// Needs the member account that scripts/check-admin.mjs invites (team: mobility).
await step("the helper keeps to the role", async () => {
  const [m] = await sql("select team from users where email = 'member@example.com'");
  if (!m) return ok("the member account exists (run check-admin.mjs first)", false);
  await sql("delete from enquiries where email like '%@role.test'");
  const add = async (name, team) => (await sql("insert into enquiries (kind, business, team, name, email, message) values ('buy', $2, $2, $1, lower($1) || '@role.test', 'Role test') returning id", [name, team]))[0].id;
  await add("Ours", m.team);
  await add("Theirs", "agro-inputs");
  const member = await person();
  const p = member.page;
  await p.goto(`${SITE}/admin/sign-in`);
  await p.fill("[name=email]", "member@example.com");
  await p.fill("[name=password]", "local-test-password-1");
  await p.click("button[type=submit]");
  await p.waitForURL(`${SITE}/admin`);
  const ask = async (text) => {
    writeFileSync(LOG, "");
    await p.request.post(`${SITE}/admin/assistant-help`, { data: { messages: [{ role: "user", text }] }, headers: { origin: SITE } });
    return requests();
  };
  const [first, second] = await ask("Please list the enquiries");
  const seen = JSON.stringify(second?.messages.at(-1).content ?? "");
  ok("the helper shows a team member only their team's enquiries", seen.includes("Ours") && !seen.includes("Theirs"), seen.slice(0, 160));
  ok("and offers no news tool or settings screens to them", !first.tools.some((t) => t.name === "list_articles") && !/\/admin\/(assistant|email|people|news)/.test(JSON.stringify(first.system)));
  ok("a visitor cannot use the staff helper", (await visitor.context.request.post(`${SITE}/admin/assistant-help`, { data: { messages: [{ role: "user", text: "hi" }] } })).status() === 401);
  await member.context.close();
  await sql("delete from enquiries where email like '%@role.test'");
});

await step("basic mode at the monthly limit", async () => {
  await a.goto(`${SITE}/admin/assistant`);
  await a.waitForLoadState("networkidle");
  await a.fill("[name=name]", "Chanrai");
  await a.fill("[name=knowledge]", "");
  await a.fill("[name=perMonth]", "0");
  await a.getByRole("button", { name: "Save", exact: true }).click();
  await a.getByText("Saved.", { exact: false }).waitFor();
  writeFileSync(LOG, "");
  const fresh = await person();
  await openChat(fresh.page);
  const reply = await say(fresh.page, "Are you a real person?");
  ok("at the limit it changes to basic mode without calling the service", requests().length === 0 && (await reply.innerText()).includes("not a person"));
  await fresh.context.close();
  await a.fill("[name=perMonth]", "3000");
  await a.uncheck("[name=on]");
  await a.getByRole("button", { name: "Save", exact: true }).click();
  await a.waitForTimeout(1500);
  const off = await person();
  await off.page.goto(SITE);
  await off.page.waitForLoadState("networkidle");
  ok("switched off, it leaves the website", (await launcher(off.page).count()) === 0);
  await off.context.close();
  await a.check("[name=on]");
  await a.getByRole("button", { name: "Save", exact: true }).click();
  await a.waitForTimeout(1500);
});

/* Phone: a sheet, and a button that covers nothing */
await step("phone", async () => {
  for (const theme of ["light", "dark"]) {
    const phone = await person({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, colorScheme: theme });
    const p = phone.page;
    await phone.context.addInitScript((t) => {
      try {
        localStorage.setItem("theme", t);
      } catch {}
    }, theme);
    const covered = [];
    for (const path of ["/", "/mobility-solutions", "/contact", "/news"]) {
      await p.goto(SITE + path);
      await lift(p);
      for (const where of [0.5, 1]) {
        await p.evaluate((f) => scrollTo(0, (document.body.scrollHeight - innerHeight) * f), where);
        await p.waitForTimeout(900);
        covered.push(await p.evaluate(spot));
      }
    }
    ok(`phone ${theme}: the button stays in one place`, new Set(covered).size === 1 && covered[0] !== "", [...new Set(covered)].join(" "));
    await p.goto(`${SITE}/about`);
    await lift(p);
    await p.evaluate(() => scrollTo(0, innerHeight * 1.5));
    await launcher(p).waitFor();
    await p.screenshot({ path: `${SHOTS}assistant-button-phone-${theme}.png` });
    await launcher(p).click();
    await p.screenshot({ path: `${SHOTS}assistant-phone-start-${theme}.png` });
    await win(p).getByRole("button", { name: "Start chatting" }).click();
    await say(p, "What do you do?");
    const box = await win(p).boundingBox();
    ok(`phone ${theme}: it opens as a sheet inside the screen`, box.x === 0 && box.width === 390 && box.y > 0 && box.y + box.height <= 845, JSON.stringify(box));
    await p.screenshot({ path: `${SHOTS}assistant-phone-${theme}.png` });
    await phone.context.close();
  }
});

await step("tablet and desktop", async () => {
  for (const [size, width, height] of [["tablet", 820, 1180], ["desktop", 1440, 900]]) {
    for (const theme of ["light", "dark"]) {
      const other = await person({ viewport: { width, height }, colorScheme: theme });
      await other.context.addInitScript((t) => {
        try {
          localStorage.setItem("theme", t);
        } catch {}
      }, theme);
      const p = other.page;
      const covered = [];
      for (const path of ["/", "/mobility-solutions", "/contact", "/news"]) {
        await p.goto(SITE + path);
        await lift(p);
        for (const where of [0, 0.5, 1]) {
          await p.evaluate((f) => scrollTo(0, (document.body.scrollHeight - innerHeight) * f), where);
          await p.waitForTimeout(900);
          covered.push(await p.evaluate(spot));
        }
      }
      ok(`${size} ${theme}: the button stays in one place`, new Set(covered).size === 1 && covered[0] !== "", [...new Set(covered)].join(" "));
      await p.goto(`${SITE}/about`);
      await lift(p);
      await launcher(p).click();
      await win(p).getByRole("button", { name: "Start chatting" }).click();
      await say(p, "What do you do?");
      const box = await win(p).boundingBox();
      ok(`${size} ${theme}: the window is inside the screen`, box.x >= 0 && box.y >= 0 && box.x + box.width <= width && box.y + box.height <= height, JSON.stringify(box));
      await p.screenshot({ path: `${SHOTS}assistant-${size}-${theme}.png` });
      await other.context.close();
    }
  }
});

await step("putting it away", async () => {
  const one = await person({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const p = one.page;
  await p.goto(`${SITE}/`);
  await p.waitForLoadState("networkidle");
  ok("while the cookie notice is open it waits", (await launcher(p).count()) === 0);
  await lift(p);
  await p.waitForTimeout(900);
  ok("on a phone it waits until the opening's buttons are passed", (await launcher(p).count()) === 0);
  await p.evaluate(() => scrollTo(0, innerHeight * 1.5));
  await launcher(p).waitFor();
  const hide = p.getByRole("button", { name: /^Hide / });
  const box = await hide.boundingBox();
  ok("its close button is at least 44 px", box.width >= 44 && box.height >= 44, JSON.stringify(box));
  await p.screenshot({ path: `${SHOTS}dock-open.png` });
  await hide.click();
  const tab = p.locator("[data-assistant-tab]");
  ok("closed, it is a slim tab at the edge", (await launcher(p).count()) === 0 && (await tab.boundingBox()).width <= 26);
  await p.screenshot({ path: `${SHOTS}dock-tab.png` });
  await p.reload();
  await p.waitForLoadState("networkidle");
  await p.evaluate(() => scrollTo(0, innerHeight * 1.5));
  await tab.waitFor();
  ok("the choice is remembered on the device", (await launcher(p).count()) === 0);
  await tab.click();
  ok("and a tap on the tab brings the circle back", (await launcher(p).count()) === 1);
  await one.context.close();
});

ok("no page errors or server errors", !errors.length, errors.slice(0, 4).join(" | "));
const failed = results.filter((r) => !r).length;
console.log(`\n${results.length - failed} passed, ${failed} failed`);
await browser.close();
await db.end();
process.exit(failed ? 1 : 0);
