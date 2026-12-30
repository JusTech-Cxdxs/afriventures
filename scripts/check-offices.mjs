// The right office for each country: on the contact page, in the assistant (basic mode) and in the email a
// visitor gets. The connection's country is set by the header the hosting service adds. Needs a LOCAL site
// with a LOCAL database, no AI service, and a catching mail server writing to MAIL:
//   DATABASE_URL=… MAIL=/path/mail.txt node scripts/check-offices.mjs
import { createRequire } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";
import pg from "pg";
import { pick, picked } from "./pick.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");

const SITE = process.env.SITE ?? "http://localhost:3100";
const URL_ = process.env.DATABASE_URL ?? "";
const MAIL = process.env.MAIL ?? "/tmp/mail.txt";
if (!/localhost|127\.0\.0\.1/.test(SITE) || !/localhost|127\.0\.0\.1/.test(URL_)) throw new Error("Local site and local database only.");
const db = new pg.Client({ connectionString: URL_ });
await db.connect();

const STREETS = { NG: "Oshodi Apapa", IN: "Andheri", AE: "JAFZA View" };
// code, name chosen in the form, the company and email expected
const CASES = [
  ["NG", "Nigeria", "Afri Ventures", "africa@afriventures.com"],
  ["IN", "India", "Afri Ventures (India) Pvt Ltd", "india@afriventures.com"],
  ["AE", "United Arab Emirates", "Afri Ventures FZE", "dubai@afriventures.com"],
  ["GH", "Ghana", "Afcott Ghana Ltd", "ghana@afcott.com"],
  ["CI", "Côte d’Ivoire", "Afcott CI Sarl", "ivc@afcott.com"],
  ["DE", "Another country", "Afri Ventures", "africa@afriventures.com"],
  ["", "", "Afri Ventures", "africa@afriventures.com"],
];

const results = [];
function ok(name, pass, detail = "") {
  results.push(pass);
  console.log(`${pass ? "ok  " : "FAIL"} ${name}${pass || !detail ? "" : ` — ${detail.replace(/\s+/g, " ").slice(0, 300)}`}`);
}
/** Only this country's street, if it has one, and no other's. */
// The Dubai office address is not shown until the client confirms it.
const streets = (text, code) => Object.entries(STREETS).every(([c, street]) => text.includes(street) === (c === code && c !== "AE"));
const decode = (mail) => Buffer.from(mail.replace(/=\n/g, "").replace(/=([0-9A-F]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16))), "latin1").toString("utf8");

const browser = await chromium.launch();
for (const [code, name, company, email] of CASES) {
  const label = code || "unknown";
  await db.query("delete from attempts");
  writeFileSync(MAIL, "");
  const headers = code ? { "x-vercel-ip-country": code } : {};
  const context = await browser.newContext({ viewport: { width: 1366, height: 650 }, extraHTTPHeaders: headers });
  const page = await context.newPage();
  await page.goto(`${SITE}/contact`, { waitUntil: "networkidle" });
  const card = await page.locator("#office").innerText();
  ok(`${label} page: company and email`, card.includes(company) && card.includes(email), card);
  ok(`${label} page: no other country's address`, streets(card, code), card);
  ok(`${label} page: the placeholder number is Nigeria's only, and never a link`, card.includes("456 7890") === (code === "NG") && !(await page.locator('a[href^="tel:+234"]:not([href="tel:+2347016555555"])').count()), card);
  const footer = await page.locator("footer").innerText();
  ok(`${label} footer: no street address or hours`, streets(footer, "") && !/8:00/.test(footer) && footer.includes("Find your office"), footer);
  const form = await picked(page, "country");
  ok(`${label} form: the country is filled from the guess`, form === name, form);

  // The assistant, asked for an address.
  const reply = await (await fetch(`${SITE}/api/assistant`, { method: "POST", headers: { ...headers, origin: SITE, "content-type": "application/json" }, body: JSON.stringify({ action: "message", message: "What is your address?", page: "/" }) })).text();
  const said = JSON.parse(reply.trim().split("\n").at(-1)).reply ?? "";
  console.log(`     assistant (${label}): ${said.replace(/\s+/g, " ")}`);
  ok(`${label} assistant: the right office and no other address`, streets(said, code) && (code && code !== "DE" ? said.includes(company) : /which country/i.test(said) && said.includes(email)), said);
  const { office } = await (await fetch(`${SITE}/api/office`, { headers })).json();
  ok(`${label} assistant: the Contact tab`, office.company === company && office.email === email, JSON.stringify(office));

  // The email the visitor gets.
  if (name) await pick(page, "country", name);
  await pick(page, "kind", "buy");
  await page.fill('input[name="name"]', "Test Person");
  await page.fill('input[name="email"]', `visitor-${label.toLowerCase()}@example.com`);
  await page.fill('textarea[name="message"]', "A test message about a quotation.");
  await page.waitForTimeout(3200);
  await page.locator('form#write button[type="submit"]').click();
  await page.locator('form#write, [role="status"]').first().waitFor();
  let mine = "";
  for (let i = 0; i < 20 && !mine; i++) {
    await page.waitForTimeout(500);
    mine = decode(readFileSync(MAIL, "utf8").split("\n=====\n").find((m) => new RegExp(`^To: visitor-${label.toLowerCase()}@`, "m").test(m)) ?? "");
  }
  const foot = mine.slice(mine.lastIndexOf("Touching Lives"), mine.lastIndexOf("You are receiving") + 60);
  ok(`${label} email: the foot names the office of the country`, mine.includes(company) && foot.includes(email), foot || "no email arrived");
  ok(`${label} email: no other country's address, no WhatsApp link`, streets(mine, code) && !mine.includes("wa.me"), foot);

  // The visitor changes the country.
  if (!code) {
    await page.goto(`${SITE}/contact`, { waitUntil: "networkidle" });
    await pick(page.locator("#office"), page.locator("#office").getByRole("combobox"), { label: "India" });
    ok("choosing India shows Mumbai and fills the form", (await page.locator("#office").innerText()).includes("Andheri") && (await picked(page, "country")) === "India");
  }
  await context.close();
}
await browser.close();
await db.end();
console.log(`\n${results.filter(Boolean).length} passed, ${results.filter((r) => !r).length} failed`);
process.exit(results.every(Boolean) ? 0 : 1);
