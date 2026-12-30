// Every row of cards, on every page and width: after each of ten moves each way, either the grid ends
// exactly at the page's right line, or a card reaches the right edge of the screen; and a card stands
// whole at the page's left line.   SITE=http://localhost:3100 node scripts/check-rows.mjs
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");

const SITE = process.env.SITE ?? "http://localhost:3100";
const PAGES = ["/", "/about", "/careers", "/esg", "/news", "/contact", "/agro-inputs", "/agro-processing", "/agro-commodities", "/mobility-solutions", "/other-ventures", "/news/isolo-assembly-soueast-s07", "/privacy"];
const SIZES = [[1280, 720], [1366, 650], [1440, 900], [1536, 864], [1920, 1080], [360, 780, true], [390, 844, true], [430, 932, true]];

/** In the page: how the row stands. */
const look = (i) => {
  const row = document.querySelectorAll("[data-row]")[i];
  const wrap = row.closest("section, main").querySelector(".wrap") ?? document.querySelector(".wrap");
  const width = document.documentElement.clientWidth;
  const gutter = parseFloat(getComputedStyle(wrap).paddingLeft);
  const left = wrap.getBoundingClientRect().left + gutter;
  const right = width - left;
  const cards = [...row.children].filter((c) => c.offsetWidth).map((c) => c.getBoundingClientRect());
  const grid = getComputedStyle(row).overflowX === "visible";
  const seen = cards.filter((r) => r.right > 0 && r.left < width);
  const reaches = seen.some((r) => r.left < width - 1 && r.right >= width - 1);
  const ends = Math.abs(Math.max(...cards.map((r) => r.right)) - right) <= 1.5;
  const starts = cards.some((r) => Math.abs(r.left - left) <= 1.5);
  return { grid, ok: grid ? ends && starts : (reaches || ends) && starts, reaches, ends, starts, left: Math.round(left), lefts: seen.map((r) => Math.round(r.left)).slice(0, 6), count: cards.length };
};

const browser = await chromium.launch();
const failures = [];
let rows = 0;
let checks = 0;
for (const [width, height, phone] of SIZES) {
  const context = await browser.newContext({ viewport: { width, height }, isMobile: Boolean(phone), hasTouch: Boolean(phone) });
  const page = await context.newPage();
  page.on("pageerror", (e) => failures.push(`${page.url()} ${width}: ${e.message}`));
  for (const path of PAGES) {
    await page.goto(SITE + path);
    await page.waitForLoadState("networkidle");
    await page.keyboard.press("Escape");
    // Nothing that slides sideways may be left out of this test unnoticed.
    const unmarked = await page.evaluate(() =>
      [...document.querySelectorAll("main ul, main ol")].filter((e) => !e.matches("[data-row]") && !e.closest("nav, [role=tablist]") && /auto|scroll/.test(getComputedStyle(e).overflowX) && e.scrollWidth > e.clientWidth + 4).map((e) => e.className),
    );
    for (const u of unmarked) failures.push(`${path} ${width}: a sliding list that is not tested: ${u}`);
    const count = await page.locator("[data-row]").count();
    for (let i = 0; i < count; i++) {
      const row = page.locator("[data-row]").nth(i);
      if (!(await row.isVisible())) continue;
      await row.evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" }));
      await page.waitForTimeout(700);
      rows++;
      const name = `${path} row ${i + 1} at ${width}px`;
      const first = await page.evaluate(look, i);
      checks++;
      if (!first.ok) failures.push(`${name}, at rest: ${JSON.stringify(first)}`);
      if (first.grid) continue;
      const arrows = row.locator("xpath=..").locator(":scope > div button");
      const clicks = (await arrows.count()) === 2 && (await arrows.first().isVisible());
      const moves = await row.evaluate((e) => e.scrollWidth - e.clientWidth > 4);
      if (!moves) continue;
      for (const way of [1, -1]) {
        for (let n = 1; n <= 10; n++) {
          if (clicks) await arrows.nth(way > 0 ? 1 : 0).click();
          else await row.evaluate((e, w) => e.scrollBy({ left: w * (e.children[1].offsetLeft - e.children[0].offsetLeft), behavior: "smooth" }), way);
          await page.waitForTimeout(clicks && n % 4 === 0 ? 120 : 850);
          if (clicks && n % 4 === 0) continue; // a quick second press, before it has come to rest
          const state = await page.evaluate(look, i);
          checks++;
          if (!state.ok) {
            failures.push(`${name}, ${way > 0 ? "forward" : "back"} ${n}: ${JSON.stringify(state)}`);
            break;
          }
        }
      }
    }
  }
  await context.close();
  console.log(`${width}px done`);
}
await browser.close();
console.log(`${rows} rows looked at, ${checks} checks, ${failures.length} failures`);
for (const f of failures.slice(0, 30)) console.log("FAIL", f);
process.exit(failures.length ? 1 : 0);
