// Point 12: change every field in the admin, publish, find the change on the public site, undo, and
// find the original again. Run against a local site with a LOCAL database only:
//   SITE=http://localhost:3100 EMAIL=… PASSWORD=… node scripts/check-fields.mjs [page…]
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright");

const SITE = process.env.SITE ?? "http://localhost:3100";
if (!/localhost|127\.0\.0\.1/.test(SITE)) throw new Error("This test publishes changes: run it on a local site only.");

const PAGES = ["home", "about", "agro-inputs", "agro-processing", "agro-commodities", "mobility-solutions", "other-ventures", "esg", "careers", "news", "contact", "legal", "site", "logos", "companies", "menus", "jobs"];
const everywhere = ["/", "/contact", "/about", "/careers", "/esg", "/news", "/privacy", "/cookies", "/terms", "/agro-inputs", "/agro-processing", "/agro-commodities", "/mobility-solutions", "/other-ventures", "/no-such-page", "/news/isolo-assembly-soueast-s07", "/search-index"];
const adminUrl = (id) => (["logos", "companies", "menus", "jobs"].includes(id) ? `/admin/${id}` : `/admin/pages/${id}`);

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
page.on("dialog", (d) => d.accept());
await page.goto(`${SITE}/admin/sign-in`);
await page.fill("[name=email]", process.env.EMAIL ?? "ada@example.com");
await page.fill("[name=password]", process.env.PASSWORD ?? "local-test-password-1");
await page.click("button[type=submit]");
await page.waitForURL(`${SITE}/admin`);

/** The public pages as a visitor's browser receives them, without cookies. */
const visitor = await browser.newContext();
async function site() {
  const all = await Promise.all(everywhere.map(async (path) => (await visitor.request.get(SITE + path)).text()));
  return all.join("\n");
}
const has = (html, value) => {
  const forms = [value, value.replace(/&/g, "&amp;"), encodeURIComponent(value), value.replace(/\//g, "\\/")];
  return forms.some((f) => html.includes(f));
};

/** A new picture or film nobody else has, sent the way the admin sends them. */
let made = 0;
const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
const film = readFileSync(new URL("../public/brands/baic.mp4", import.meta.url)).subarray(0, 4096);
async function upload(isFilm) {
  const id = (Date.now().toString(16) + String(++made).padStart(20, "0")).slice(-32).padStart(32, "0");
  const bytes = Buffer.concat([isFilm ? film : png, Buffer.from(`\n${id}`)]);
  await context.request.post(`${SITE}/admin/upload?id=${id}&part=0`, { data: bytes, headers: { origin: SITE, "content-type": "application/octet-stream" } });
  const answer = await (await context.request.post(`${SITE}/admin/upload`, { data: { id, count: 1, name: `test-${made}.${isFilm ? "mp4" : "png"}` }, headers: { origin: SITE } })).json();
  if (!answer.src) throw new Error(`Upload failed: ${answer.error}`);
  return answer.src;
}

const bad = [];
const totals = { text: 0, link: 0, media: 0, switch: 0, choice: 0 };
const only = process.argv.slice(2);
let number = 0;

for (const id of only.length ? only : PAGES) {
  await page.goto(SITE + adminUrl(id));
  const count = await page.locator("[data-part]").count();
  for (let index = 0; index < count; index++) {
    await page.goto(SITE + adminUrl(id));
    const part = page.locator(`[data-part="${index}"]`);
    const title = (await part.locator("> button").innerText()).trim();
    const opener = part.locator("> button");
    const open = async () => {
      if ((await opener.getAttribute("aria-expanded")) !== "true") await opener.click();
    };
    await open();
    const act = async (name, expect) => {
      await part.getByRole("button", { name, exact: true }).click();
      const good = part.locator(".bar .note[role=status]", { hasText: expect });
      const wrong = part.locator(".bar .note.bad");
      await good.or(wrong).first().waitFor({ timeout: 30_000 });
      if (await wrong.count()) throw new Error(await wrong.innerText());
    };
    // Every closed entry of every list is opened, and the job list is given an opening to work on.
    if (id === "jobs" || title.includes("Job openings")) {
      const add = part.getByRole("button", { name: "Add", exact: true });
      if (await add.count()) await add.first().click();
    }
    await part.locator("details").evaluateAll((all) => all.forEach((d) => (d.open = true)));

    const where = `${id} › ${title}`;
    const changes = [];
    const boxes = part.locator('.editor input:not([type="checkbox"]):not([type="file"]):not([type="search"]):not([type="url"]):not([readonly]):not([role="combobox"]), .editor textarea');
    for (let i = 0; i < (await boxes.count()); i++) {
      const box = boxes.nth(i);
      const [type, label, old] = await box.evaluate((e) => [e.type, e.closest("label")?.childNodes[0]?.textContent?.trim() ?? "", e.value]);
      if (label === "Length in seconds") continue;
      const n = ++number;
      if (type === "date") {
        await box.fill(`${2100 + (n % 700)}-03-07`);
        changes.push({ kind: "text", label, find: `7 March ${2100 + (n % 700)}`, old });
      } else if (label === "Link address") {
        const value = old.startsWith("http") ? `https://example.com/zq${n}z` : `/contact?zq${n}z`;
        await box.fill(value);
        changes.push({ kind: "link", label, find: `zq${n}z`, old });
      } else if (label === "WhatsApp number") {
        await box.fill(`+1 555 ${n} 0000`);
        changes.push({ kind: "link", label, find: `1555${n}0000`, old });
      } else {
        await box.fill(`Zq${n}z`);
        changes.push({ kind: "text", label, find: `Zq${n}z`, old });
      }
    }
    const pickers = part.locator(".editor .media");
    for (let i = 0; i < (await pickers.count()); i++) {
      const picker = pickers.nth(i);
      const label = (await picker.locator("> span").first().innerText()).trim();
      const button = picker.locator("[data-choose]");
      const isFilm = (await button.innerText()).includes("film");
      const src = await upload(isFilm);
      await button.click();
      await picker.locator(`dialog [data-src="${src}"]`).click();
      changes.push({ kind: "media", label, find: src, old: "" });
    }

    const report = async (list, expected) => {
      if (!list.length) return;
      try {
        await act("Publish", "Published");
      } catch (error) {
        bad.push(`${where}: could not publish: ${error.message}`);
        return;
      }
      const after = await site();
      for (const c of list) {
        totals[c.kind]++;
        if (!expected(c, after)) bad.push(`${where}: “${c.label}” (was “${c.old.slice(0, 40)}”) did not appear on the site`);
      }
      try {
        await act("Undo last publish", "undone");
      } catch (error) {
        bad.push(`${where}: could not undo: ${error.message}`);
        return;
      }
      const back = await site();
      const left = list.filter((c) => c.find && has(back, c.find));
      if (left.length) bad.push(`${where}: still on the site after undo: ${left.map((c) => c.label).join(", ")}`);
    };
    await report(changes, (c, html) => has(html, c.find));

    // Switches and choices change the page without adding a word: one at a time, the page must differ.
    await page.goto(SITE + adminUrl(id));
    await open();
    await part.locator("details").evaluateAll((all) => all.forEach((d) => (d.open = true)));
    for (const [kind, selector] of [["switch", '.editor input[type="checkbox"]'], ["choice", ".editor select"]]) {
      // One of each kind of switch or choice in the part is enough: they are the same control repeated.
      const seen = new Set();
      for (let i = 0; i < (await part.locator(selector).count()); i++) {
        const control = part.locator(selector).nth(i);
        const label = (await control.evaluate((e) => e.closest("label")?.textContent?.trim().slice(0, 40) ?? "")).split("\n")[0];
        const key = kind === "choice" ? label.slice(0, 12) : label;
        if (seen.has(key)) continue;
        seen.add(key);
        const before = strip(await site());
        if (kind === "switch") await control.click();
        else {
          const values = await control.locator("option").evaluateAll((all) => all.map((o) => o.value));
          const now = await control.inputValue();
          const next = values.find((v) => v !== now && v !== "");
          if (!next) continue;
          await control.selectOption(next);
        }
        await report([{ kind, label, find: "", old: "" }], (_, html) => strip(html) !== before);
        await page.goto(SITE + adminUrl(id));
        await open();
        await part.locator("details").evaluateAll((all) => all.forEach((d) => (d.open = true)));
      }
    }
    console.log(`${where}: ${changes.length} fields${bad.length ? `, ${bad.length} problems so far` : ""}`);
  }
}

/** What differs between two loads of the same page anyway is left out. */
function strip(html) {
  return html.replace(/<script[^>]*src=[^>]*><\/script>/g, "").replace(/"b":"[^"]+"/g, "");
}

console.log("\nChecked:", totals);
console.log(bad.length ? `\n${bad.length} problems:\n${bad.join("\n")}` : "\nEvery field reached the site and came back.");
await browser.close();
process.exit(bad.length ? 1 : 0);
