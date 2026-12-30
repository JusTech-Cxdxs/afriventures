// The whole path in the admin, for each role. Run against a local site with a LOCAL, EMPTY database
// (the first administrator already set up), and an SMTP catcher that appends every mail to MAIL:
//   SITE=… DATABASE_URL=… MAIL=/path/mail.txt SHOTS=/path/ node scripts/check-admin.mjs
import { createHmac } from "node:crypto";
import { createRequire } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";
import pg from "pg";
import { pick } from "./pick.mjs";
import sharp from "sharp";
const { chromium } = createRequire(import.meta.url)("playwright");

const SITE = process.env.SITE ?? "http://localhost:3100";
const URL_ = process.env.DATABASE_URL ?? "";
if (!/localhost|127\.0\.0\.1/.test(SITE) || !/localhost|127\.0\.0\.1/.test(URL_)) throw new Error("Local site and local database only.");
const MAIL = process.env.MAIL;
const SHOTS = process.env.SHOTS ?? "/tmp/";
const PASS = "local-test-password-1";
const db = new pg.Client({ connectionString: URL_ });
await db.connect();
const sql = async (q, v) => (await db.query(q, v)).rows;

const browser = await chromium.launch();
const results = [];
const errors = [];
function ok(name, pass, detail = "") {
  results.push([pass, name]);
  console.log(`${pass ? "ok  " : "FAIL"} ${name}${pass || !detail ? "" : ` — ${detail}`}`);
}
async function person(options = {}) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...options });
  const page = await context.newPage();
  page.setDefaultTimeout(20_000);
  page.on("dialog", (d) => d.accept(d.type() === "prompt" ? "/contact" : undefined));
  page.on("pageerror", (e) => errors.push(`${page.url()}: ${e.message}`));
  page.on("response", (r) => r.status() >= 500 && errors.push(`${r.status()} ${r.url()}`));
  return { context, page };
}
const said = (page, text) => page.locator(".note[role=status], [role=status]", { hasText: text }).first().waitFor();
async function signIn(page, email, password = PASS) {
  await sql("delete from attempts");
  await page.goto(`${SITE}/admin/sign-in`);
  await page.fill("[name=email]", email);
  await page.fill("[name=password]", password);
  await page.click("button[type=submit]");
  await page.waitForURL(/\/admin(\/code.*)?$/);
}
const code = (secret) => {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const bits = [...secret.replace(/\s|=/g, "")].map((c) => alphabet.indexOf(c).toString(2).padStart(5, "0")).join("");
  const key = Buffer.from(bits.match(/.{8}/g).map((b) => parseInt(b, 2)));
  const time = Buffer.alloc(8);
  time.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)));
  const h = createHmac("sha1", key).update(time).digest();
  const at = h[h.length - 1] & 15;
  return String((h.readUInt32BE(at) & 0x7fffffff) % 1e6).padStart(6, "0");
};
const step = async (name, job) => {
  try {
    await job();
  } catch (error) {
    await admin.page.screenshot({ path: `${SHOTS}fail-${results.length}.png` }).catch(() => {});
    ok(name, false, error.message.split("\n").slice(0, 8).join(" / "));
  }
};

const admin = await person();
const a = admin.page;
await signIn(a, "ada@example.com");
await sql("delete from enquiries");

/* Teams: each gets an address, and a test address takes all mail before launch */
await step("teams and addresses saved", async () => {
  await a.goto(`${SITE}/admin/teams`);
  await a.fill("[name=test]", "test@example.com");
  await a.fill("[name='mobility.email']", "one@example.com, two@example.com");
  await a.click("button:has-text('Save')");
  await said(a, "test address");
  ok("teams and addresses saved, several addresses in one team", true);
});

/* Every kind of enquiry from the public form */
const kinds = [
  ["buy", "agro-inputs"],
  ["supply", "agro-commodities"],
  ["partnership", ""],
  ["cv", ""],
  ["press", ""],
  ["other", "mobility"],
];
writeFileSync(`${SHOTS}cv.pdf`, "%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n");
for (const [kind, business] of kinds) {
  await step(`enquiry: ${kind}`, async () => {
    await sql("delete from attempts");
    const v = await person();
    const p = v.page;
    await p.goto(`${SITE}/contact`);
    await p.keyboard.press("Escape");
    await pick(p, "kind", kind);
    await pick(p, "business", business);
    await p.fill("#write [name=name]", `Visitor ${kind}`);
    await p.fill("#write [name=email]", `${kind}@example.com`);
    if (kind === "partnership") {
      await p.fill("#write [name=company]", "Partner Ltd");
      await pick(p.locator("#write"), "country", { index: 1 });
    }
    if (kind === "cv") {
      await p.fill("#write [name=position]", "Field officer");
      await p.setInputFiles("#write [name=cv]", `${SHOTS}cv.pdf`);
    }
    await p.fill("#write [name=message]", `A test message about ${kind}, long enough to send.`);
    await p.waitForTimeout(3200);
    await p.click("#write button[type=submit]");
    await p.locator("#write").waitFor({ state: "detached" });
    const [row] = await sql("select kind, business, cv is not null as cv, delivered from enquiries where email = $1", [`${kind}@example.com`]);
    ok(`enquiry: ${kind} saved and emailed`, row?.kind === kind && row.business === business && row.cv === (kind === "cv") && row.delivered, JSON.stringify(row));
    await v.context.close();
  });
}
ok("team mail goes only to the test address before launch", MAIL && !/RCPT TO:<(one|two)@|^To: (one|two)@/m.test(readFileSync(MAIL, "utf8")));

/* The table, filters, one enquiry, CV, reply, export, bulk, delete */
await step("table", async () => {
  await a.goto(`${SITE}/admin/enquiries`);
  ok("table shows the six enquiries", (await a.locator("tbody tr").count()) === 6);
  ok("tabs carry numbers", /CVs\s*1/.test(await a.locator(".tabs").innerText()));
  await a.goto(`${SITE}/admin/enquiries?kind=supply`);
  ok("tab filters by kind", (await a.locator("tbody tr").count()) === 1);
  await a.goto(`${SITE}/admin/enquiries`);
  await a.fill(".filters [name=q]", "partnership");
  await a.click(".filters button");
  await a.waitForURL(/q=partnership/);
  ok("search finds one", (await a.locator("tbody tr").count()) === 1);
  await a.goto(`${SITE}/admin/enquiries?business=mobility&sort=name&from=2020-01-01&to=2099-01-01&status=new`);
  ok("business, date, status and sort filters work together", (await a.locator("tbody tr").count()) === 1);
});
await step("cv", async () => {
  await a.goto(`${SITE}/admin/enquiries?kind=cv`);
  await a.click("tbody th a");
  await a.waitForURL(/enquiries\/\d+$/);
  const view = await a.locator("a:has-text('View CV')").getAttribute("href");
  const got = await admin.context.request.get(SITE + view);
  ok("CV can be viewed", got.headers()["content-type"] === "application/pdf" && (await got.body()).toString().startsWith("%PDF"));
  const [download] = await Promise.all([a.waitForEvent("download"), a.click("a:has-text('Download CV')")]);
  ok("CV downloads", download.suggestedFilename() === "cv.pdf");
  await pick(a, "status", "in progress");
  await pick(a, "stage", "shortlisted");
  await pick(a, "assignee", { label: "Ada Admin" });
  await a.fill("[name=note]", "Call on Monday");
  await a.click("button:has-text('Save')");
  await said(a, "Saved");
  const [row] = await sql("select status, stage, assignee from enquiries where kind = 'cv'");
  ok("status, stage and person in charge are kept", row.status === "in progress" && row.stage === "shortlisted" && row.assignee);
  await a.fill("[name=reply]", "Thank you. We will write again soon.");
  await a.click("button:has-text('Send reply')");
  await said(a, "Sent to cv@example.com");
  await a.reload();
  const history = await a.locator("main").innerText();
  ok("note and reply are in the history", history.includes("Call on Monday") && history.includes("We will write again soon"));
  await a.screenshot({ path: `${SHOTS}enquiry-cv.png`, fullPage: true });
});
await step("export and bulk", async () => {
  await a.goto(`${SITE}/admin/enquiries`);
  const csv = await (await admin.context.request.get(`${SITE}/admin/export`)).text();
  ok("export holds every enquiry", csv.split("\r\n").length >= 7 && csv.includes("buy@example.com"));
  await a.locator("tbody input[type=checkbox]").nth(0).check();
  await a.locator("tbody input[type=checkbox]").nth(1).check();
  await pick(a, a.getByRole("combobox", { name: "Change status" }), "closed");
  await said(a, "Changed 2 of 2");
  ok("several changed at once", (await sql("select count(*)::int as n from enquiries where status = 'closed'"))[0].n === 2);
  await a.goto(`${SITE}/admin/enquiries?kind=press`);
  await a.click("tbody th a");
  await a.click("button:has-text('Delete this enquiry')");
  await a.waitForURL(`${SITE}/admin/enquiries`);
  ok("an enquiry can be deleted", !(await sql("select 1 from enquiries where kind = 'press'")).length);
});

/* People and roles */
const link = async (email) => {
  for (let i = 0; i < 40; i++) {
    const mail = readFileSync(MAIL, "utf8").split("=====").filter((m) => m.includes(email)).at(-1) ?? "";
    const text = mail.replace(/=\n/g, "").replace(/=3D/g, "=");
    const found = text.match(/\/admin\/reset\?key=([\w-]+)/);
    if (found) return found[0];
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error("no invitation arrived");
};
const staff = [["editor", "Eve Editor", ""], ["member", "Musa Member", "mobility"], ["hr", "Hana Hr", ""]];
const people = {};
for (const [role, name, team] of staff) {
  await step(`invite ${role}`, async () => {
    await a.goto(`${SITE}/admin/people`);
    const form = a.locator("form", { hasText: "Send invitation" }).last();
    await form.locator("[name=name]").fill(name);
    await form.locator("[name=email]").fill(`${role}@example.com`);
    await pick(form, "role", role);
    await pick(form, "team", team);
    await form.locator("button[type=submit]").click();
    await said(a, "Invitation sent");
    const u = await person();
    await u.page.goto(SITE + (await link(`${role}@example.com`)));
    await u.page.fill("[name=password]", PASS);
    await u.page.click("button[type=submit]");
    await u.page.waitForURL(`${SITE}/admin`);
    people[role] = u;
    ok(`${role} is invited, chooses a password and signs in`, true);
  });
}
const allowed = {
  editor: { yes: ["enquiries", "news", "jobs", "pages", "media", "logos", "companies", "menus"], no: ["assistant", "teams", "email", "people", "activity"] },
  member: { yes: ["enquiries"], no: ["assistant", "news", "jobs", "pages", "media", "logos", "companies", "menus", "teams", "email", "people", "activity"] },
  hr: { yes: ["enquiries", "jobs"], no: ["assistant", "news", "pages", "media", "logos", "companies", "menus", "teams", "email", "people", "activity"] },
};
for (const [role, { yes, no }] of Object.entries(allowed)) {
  await step(`${role} sees only what it should`, async () => {
    const p = people[role].page;
    const wrong = [];
    for (const [list, wanted] of [[yes, true], [no, false]])
      for (const path of list) {
        // A screen that is not theirs sends them away while it loads.
        await p.goto(`${SITE}/admin/${path}`).catch(() => {});
        await p.waitForLoadState("networkidle");
        const there = new URL(p.url()).pathname === `/admin/${path}`;
        const inMenu = (await p.locator(`aside nav a[href='/admin/${path}']`).count()) > 0;
        if (there !== wanted || inMenu !== wanted) wrong.push(path);
      }
    ok(`${role} opens only its own screens`, !wrong.length, wrong.join(", "));
  });
}
await step("member's enquiries", async () => {
  const p = people.member.page;
  await p.goto(`${SITE}/admin/enquiries`);
  const rows = await p.locator("tbody tr").allInnerTexts();
  ok("team member sees only the team's enquiries", rows.length === 1 && rows[0].includes("Visitor other"), rows.join(" | "));
  const [cv] = await sql("select id from enquiries where kind = 'cv'");
  ok("team member cannot fetch another team's CV", (await people.member.context.request.get(`${SITE}/admin/enquiries/${cv.id}/cv`)).status() === 404);
  const csv = await (await people.member.context.request.get(`${SITE}/admin/export`)).text();
  ok("team member's export holds only those", csv.includes("other@example.com") && !csv.includes("buy@example.com"));
  await p.click("tbody th a");
  await pick(p, "status", "answered");
  await p.click("button:has-text('Save')");
  await said(p, "Saved");
  await p.fill("[name=reply]", "We can help with that.");
  await p.click("button:has-text('Send reply')");
  await said(p, "Sent to");
  ok("team member changes status and replies", true);
});
await step("hr's enquiries", async () => {
  const p = people.hr.page;
  await p.goto(`${SITE}/admin/enquiries`);
  const rows = await p.locator("tbody tr").allInnerTexts();
  ok("human resources sees CVs only", rows.length === 1 && rows[0].includes("Visitor cv"), rows.join(" | "));
  await p.click("tbody th a");
  await pick(p, "stage", "interview");
  await p.click("button:has-text('Save')");
  await said(p, "Saved");
  ok("human resources sets the stage", (await sql("select stage from enquiries where kind = 'cv'"))[0].stage === "interview");
});
await step("editor saves a page", async () => {
  const p = people.editor.page;
  await p.goto(`${SITE}/admin/pages/site`);
  await p.locator("[data-part='0'] > button").click();
  await p.locator("[data-part='0']").getByRole("button", { name: "Save draft" }).click();
  await said(p, "Draft saved");
  ok("editor saves a page draft", true);
});

/* Sign-in in two steps */
await step("two steps", async () => {
  const p = people.hr.page;
  await p.goto(`${SITE}/admin/account`);
  await p.click("button:has-text('Set it up')");
  const secret = await p.locator("[data-secret]").innerText();
  await p.fill("[name=code]", code(secret));
  await p.click("button:has-text('Turn on')");
  await p.locator("text=Sign-in in two steps is on").first().waitFor();
  const again = await person();
  await signIn(again.page, "hr@example.com");
  ok("with two steps on, the password alone does not open the admin", again.page.url().includes("/admin/code"));
  await again.page.goto(`${SITE}/admin`);
  ok("and no admin page can be reached before the code", again.page.url().includes("/sign-in") || again.page.url().includes("/code"));
  await again.page.goto(`${SITE}/admin/code`);
  await again.page.fill("[name=code]", code(secret));
  await again.page.click("button[type=submit]");
  await again.page.waitForURL(`${SITE}/admin`);
  ok("the code from the app signs in", true);
  await again.context.close();
});

/* News from draft to published */
await step("news", async () => {
  await a.goto(`${SITE}/admin/news`);
  const before = await a.locator("tbody tr").count();
  ok("the three articles are in the list", before === 3, String(before));
  await a.click("button:has-text('New article')");
  await a.waitForURL(/news\/\d+$/);
  const edit = a.url();
  await a.fill("input.title", "Test article from the check");
  await a.fill("textarea >> nth=0", "A lead for the test article.");
  await a.locator("[data-block=paragraph] .rich").click();
  await a.keyboard.type("The first paragraph. ");
  await a.locator("[data-block=paragraph] [aria-label=Bold]").click();
  await a.keyboard.type("Bold words.");
  await a.click("button:has-text('+ Heading')");
  await a.fill("[data-block=heading] input[aria-label=Heading]", "A heading");
  await a.getByRole("combobox", { name: "Category" }).fill("Company");
  await a.keyboard.press("Tab");
  const main = a.locator(".media", { hasText: "Main picture" }).first();
  await main.locator("[data-choose]").click();
  await main.locator("dialog [data-src='/images/boardroom.jpg']").click();
  await a.fill("label:has-text('Description of the main picture') input", "A boardroom");
  await said(a, "Saved as a draft");
  const visitor = await person();
  const address = `${SITE}/news/test-article-from-the-check`;
  ok("a draft is not public", (await visitor.context.request.get(address)).status() === 404);
  await a.click(".savebar button:has-text('Publish')");
  await said(a, "Published");
  const live = await (await visitor.context.request.get(address)).text();
  ok("published article is on the site at once", live.includes("The first paragraph.") && live.includes("<b>Bold words.</b>") && live.includes("A heading"));
  ok("and in the news list and on the homepage", (await (await visitor.context.request.get(`${SITE}/news`)).text()).includes("Test article from the check") && (await (await visitor.context.request.get(SITE)).text()).includes("Test article from the check"));
  await a.screenshot({ path: `${SHOTS}news-editor.png` });
  await a.click(".savebar button:has-text('Unpublish')");
  await said(a, "draft again");
  ok("unpublish takes it off", (await visitor.context.request.get(address)).status() === 404);
  await a.goto(edit);
  const later = new Date(Date.now() + 86_400_000);
  await a.fill("input[type=datetime-local]", new Date(later - later.getTimezoneOffset() * 60_000).toISOString().slice(0, 16));
  await a.click(".savebar button:has-text('Schedule')");
  await said(a, "Scheduled");
  ok("a scheduled article waits", (await visitor.context.request.get(address)).status() === 404);
  await a.goto(`${SITE}/admin/news`);
  ok("the list says Scheduled", (await a.locator("tbody tr", { hasText: "Test article" }).innerText()).includes("Scheduled"));
  await a.locator("tbody tr", { hasText: "Test article" }).getByRole("button", { name: /^More for/ }).click();
  await a.getByRole("button", { name: "Duplicate" }).locator("visible=true").click();
  await a.waitForURL(/news\/\d+$/);
  await a.goto(`${SITE}/admin/news`);
  ok("duplicate makes a copy", (await a.locator("tbody tr", { hasText: "(copy)" }).count()) === 1);
  for (const title of ["(copy)", "Test article from the check"]) {
    await a.locator("tbody tr", { hasText: title }).first().getByRole("button", { name: /^More for/ }).click();
    await a.getByRole("button", { name: "Delete" }).locator("visible=true").click();
    await a.waitForTimeout(1200);
    await a.goto(`${SITE}/admin/news`);
  }
  ok("delete removes them", (await a.locator("tbody tr").count()) === 3);
  await visitor.context.close();
});

/* Large files, in pieces */
await step("media", async () => {
  const picture = await sharp(Buffer.from(Array.from({ length: 2600 * 1800 * 3 }, () => (Math.random() * 256) | 0)), { raw: { width: 2600, height: 1800, channels: 3 } }).png({ compressionLevel: 0 }).toBuffer();
  const film = Buffer.concat([readFileSync(new URL("../public/brands/baic.mp4", import.meta.url)), Buffer.alloc(35 * 1024 * 1024)]).subarray(0, 35 * 1024 * 1024);
  writeFileSync(`${SHOTS}big.png`, picture);
  writeFileSync(`${SHOTS}big.mp4`, film);
  let largest = 0;
  a.on("request", (r) => r.url().includes("/admin/upload") && (largest = Math.max(largest, r.postDataBuffer()?.length ?? 0)));
  await a.goto(`${SITE}/admin/media`);
  await a.setInputFiles(".drop input", [`${SHOTS}big.png`, `${SHOTS}big.mp4`]);
  await a.locator(".tile", { hasText: "big.mp4" }).waitFor({ timeout: 120_000 });
  await a.locator(".tile", { hasText: "big.png" }).waitFor();
  ok(`a ${(picture.length / 1048576).toFixed(1)} MB picture and a ${(film.length / 1048576).toFixed(0)} MB film upload`, picture.length > 12 * 1048576);
  ok("no request is larger than 4 MB", largest > 0 && largest <= 4 * 1048576, String(largest));
  const src = async (name) => a.locator(".tile", { hasText: name }).getAttribute("data-src");
  const filmSrc = await src("big.mp4");
  const part = await admin.context.request.get(SITE + filmSrc, { headers: { range: "bytes=0-" } });
  ok("a film is served in pieces of at most 4 MB", part.status() === 206 && (await part.body()).length <= 4 * 1048576);
  const tail = await admin.context.request.get(SITE + filmSrc, { headers: { range: "bytes=30000000-30000999" } });
  ok("any piece of the film is exact", (await tail.body()).equals(film.subarray(30000000, 30001000)));
  const pictureSrc = await src("big.png");
  const whole = await admin.context.request.get(SITE + pictureSrc);
  ok("the picture is kept as given", (await whole.body()).equals(picture));
  const sized = await admin.context.request.get(`${SITE}/_next/image?url=${encodeURIComponent(pictureSrc)}&w=640&q=85`);
  ok("and shown in a size that fits the screen", sized.status() === 200 && (await sized.body()).length < 1048576, `${sized.status()}`);
  await a.screenshot({ path: `${SHOTS}media.png` });
  // Replace a picture everywhere, then delete the replacement.
  await a.locator("[data-src='/images/boardroom.jpg']").first().click();
  const dialog = a.locator("dialog[aria-label=File]");
  ok("the library says where a file is used", !(await dialog.innerText()).includes("Nowhere"));
  await dialog.locator(".media [data-choose]").click();
  await dialog.locator(`dialog [data-src='${pictureSrc}']`).click();
  await said(a, "Replaced everywhere");
  const used = await sql("select 1 from content where live::text like $1 union all select 1 from articles where live::text like $1", [`%${pictureSrc}%`]);
  ok("replace puts the new file in every place", used.length > 0);
  await a.locator(`[data-src='${pictureSrc}']`).first().click();
  await dialog.getByRole("button", { name: "Delete" }).click();
  await said(a, "Deleted");
  ok("delete in use asks first and leaves no broken picture", !(await sql("select 1 from content where live::text like $1", [`%${pictureSrc}%`])).length && (await admin.context.request.get(SITE + pictureSrc)).status() === 404);
  await a.locator(`[data-src='${filmSrc}']`).click();
  await dialog.getByRole("button", { name: "Delete" }).click();
  await said(a, "Deleted");
  await sql("delete from content");
});

/* Email screen */
await step("email", async () => {
  await a.goto(`${SITE}/admin/email?tab=server`);
  await a.click("button:has-text('Send test email')");
  await said(a, "Sent to");
  ok("test email sends", true);
  await a.locator("button:has-text('Send again')").first().click();
  await said(a, "Sent.");
  ok("a message can be sent again", true);
  for (const kind of ["received", "partnership", "cv", "notice", "reply", "invite", "password", "reminder", "test"]) {
    await a.goto(`${SITE}/admin/email?t=${kind}`);
    await a.waitForLoadState("networkidle");
    const before = readFileSync(MAIL, "utf8").split("=====").length;
    await a.getByRole("button", { name: "Send me a test" }).click();
    await said(a, "Sent to ada@example.com");
    const mail = readFileSync(MAIL, "utf8").split("=====");
    const one = (mail.at(-2) ?? "").replace(/=\n/g, "").replace(/=3D/g, "=");
    ok(`${kind}: a preview, and a test that arrives with a plain-text part`, (await a.locator("iframe[title^=Preview]").count()) === 1 && mail.length === before + 1 && /text\/plain/.test(one) && /text\/html/.test(one) && !/EJO|authorised dealer/i.test(one));
  }
  await a.goto(`${SITE}/admin/email?t=received`);
  await a.waitForLoadState("networkidle");
  await a.fill("[name=subject]", "We have it {reference}");
  await a.getByRole("button", { name: "Save this email" }).click();
  await said(a, "Saved");
  ok("an email's words are changed and saved", JSON.stringify((await sql("select value from settings where key = 'emails'"))[0]?.value ?? {}).includes("We have it"));
  await sql("delete from settings where key = 'emails'");
});

/* The homepage blocks, the welcome screen, search, the bell and unsaved changes */
const part = (title) => a.locator("[data-part]", { hasText: title });
const openPart = async (page, title) => {
  await a.goto(`${SITE}/admin/pages/${page}`);
  await a.waitForLoadState("networkidle");
  // A part that is pressed before the page is ready does not open: press until it says it is open.
  const header = part(title).locator("> button");
  for (let i = 0; i < 20 && (await header.getAttribute("aria-expanded")) !== "true"; i++) {
    await header.click();
    await a.waitForTimeout(500);
  }
  await part(title).locator(".bar").waitFor();
  return part(title);
};
const publish = async (box) => {
  await box.getByRole("button", { name: "Publish", exact: true }).click();
  await said(a, "Published");
};
const undo = async (box) => {
  await box.getByRole("button", { name: "Undo last publish" }).click();
  await said(a, "undone");
};
const headings = async () => {
  const v = await person();
  await v.page.goto(SITE);
  const list = await v.page.locator("main h2").allTextContents();
  await v.context.close();
  return list.join(" | ");
};
await step("move and hide homepage blocks", async () => {
  const before = await headings();
  const box = await openPart("home", "Order of the homepage");
  const n = await box.getByRole("button", { name: "Move up" }).count();
  await box.getByRole("button", { name: "Move up" }).nth(n - 1).click();
  await publish(box);
  const moved = await headings();
  ok("a block moved on the homepage is moved for visitors", moved !== before && moved.split(" | ").sort().join() === before.split(" | ").sort().join(), moved);
  await undo(box);
  ok("undo puts the order back", (await headings()) === before);
  await box.getByLabel("Show on the website").last().uncheck();
  await publish(box);
  ok("a hidden block leaves the homepage", (await headings()).length < before.length);
  await undo(box);
  ok("and comes back with undo", (await headings()) === before);
});
await step("welcome screen settings", async () => {
  const shown = async () => (await (await admin.context.request.get(SITE)).text()).includes(`style="--t:`);
  ok("the welcome screen is on the site", await shown());
  const box = await openPart("site", "Welcome screen");
  await box.locator("input[type=checkbox]").uncheck();
  await publish(box);
  ok("it can be switched off", !(await shown()));
  await undo(box);
  ok("and on again", await shown());
  const length = box.locator("select, input:not([type=checkbox])").first();
  const was = await length.inputValue();
  const options = await length.locator("option").allInnerTexts();
  if (options.length) await length.selectOption({ index: options.length - 1 });
  else await length.fill("5");
  const now = await length.inputValue();
  await publish(box);
  ok("its length can be changed", was !== now && (await (await admin.context.request.get(SITE)).text()).includes(`style="--t:${now}s"`), `${was} to ${now}`);
  await undo(box);
});
await step("search, bell, unsaved changes", async () => {
  await a.goto(`${SITE}/admin`);
  await a.waitForLoadState("networkidle");
  await a.keyboard.press("Control+k");
  await a.locator("dialog[open] input").fill("Visitor buy");
  await a.locator("dialog[open] .hit", { hasText: "Visitor buy" }).first().waitFor();
  await a.keyboard.press("Enter");
  await a.waitForURL(/enquiries\/\d+/);
  ok("search (Ctrl K) finds an enquiry and opens it", true);
  await a.locator("header button[aria-label*=otification]").first().click();
  await a.getByText("Visitor", { exact: false }).first().waitFor();
  ok("the bell lists what is waiting", true);
  const box = await openPart("home", "Work with us");
  await box.locator("input[type=text], textarea").first().fill("Changed and not saved");
  let asked = "";
  a.removeAllListeners("dialog");
  a.once("dialog", (d) => {
    asked = d.message();
    d.dismiss();
  });
  await a.locator("aside a[href='/admin/news']").click();
  await a.waitForTimeout(800);
  ok("leaving with unsaved changes asks first", asked.includes("without saving") && a.url().includes("/pages/home"), asked);
  a.on("dialog", (d) => d.accept());
});

/* A table of 200 rows, and every screen on a phone and a desktop */
await sql("insert into enquiries (team, kind, business, name, email, message, country, created_at) select 'mobility', (array['buy','supply','partnership','press','other'])[1 + i % 5], 'mobility', 'Person ' || i, 'p' || i || '@example.com', 'A longer message number ' || i, 'Nigeria', now() - make_interval(hours => i) from generate_series(1, 200) i");
await step("200 rows", async () => {
  await a.goto(`${SITE}/admin/enquiries`);
  ok("200 rows come in pages of 25", (await a.locator("tbody tr").count()) === 25 && /of 9/.test(await a.locator(".pager").innerText()));
  await a.screenshot({ path: `${SHOTS}enquiries-desk.png` });
});
const screens = ["", "/assistant", "/assistant?tab=conversations", "/enquiries", "/news", "/jobs", "/pages", "/pages/home", "/media", "/logos", "/companies", "/menus", "/teams", "/email", "/email?tab=server", "/assistant?tab=knowledge", "/people", "/activity", "/account", "/visitors"];
const state = await admin.context.storageState();
for (const [size, options] of [["phone", { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }], ["tablet", { viewport: { width: 820, height: 1180 }, isMobile: true, hasTouch: true }], ["laptop", { viewport: { width: 1366, height: 650 } }], ["desk", { viewport: { width: 1920, height: 1080 } }]])
  for (const theme of ["light", "dark"]) {
    await step(`${size} ${theme}`, async () => {
      const u = await person({ ...options, storageState: state });
      await u.context.addInitScript((t) => {
        try {
          localStorage.setItem("theme", t);
        } catch {
          // The email preview is sandboxed.
        }
      }, theme);
      const wide = [];
      for (const path of screens) {
        await u.page.goto(`${SITE}/admin${path}`);
        await u.page.waitForTimeout(350);
        const over = await u.page.evaluate(() => {
          const main = document.querySelector("main");
          return Math.max(document.documentElement.scrollWidth - innerWidth, main.scrollWidth - main.clientWidth);
        });
        if (over > 1) wide.push(`${path || "/"} by ${over}`);
        await u.page.screenshot({ path: `${SHOTS}${size}-${theme}${(path || "/dashboard").replace(/[?=]/g, "-").replaceAll("/", "-")}.png` });
      }
      if (size === "laptop") {
        await u.page.goto(`${SITE}/admin`);
        const hidden = await u.page.evaluate(() => [...document.querySelectorAll('aside nav[aria-label="Dashboard"] a')].filter((l) => {
          const r = l.getBoundingClientRect();
          return r.bottom > l.closest("nav").parentElement.getBoundingClientRect().bottom + 1;
        }).map((l) => l.textContent));
        ok(`laptop ${theme}: the whole side menu shows without scrolling`, !hidden.length, hidden.join(", "));
      }
      ok(`no screen scrolls sideways on ${size}, ${theme}`, !wide.length, wide.join(", "));
      await u.context.close();
    });
  }
await sql("delete from enquiries where email like 'p%@example.com'");

ok("no page errors or server errors", !errors.length, errors.slice(0, 5).join(" | "));
const failed = results.filter(([pass]) => !pass).length;
console.log(`\n${results.length - failed} passed, ${failed} failed`);
await browser.close();
await db.end();
process.exit(failed ? 1 : 0);
