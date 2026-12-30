// What the assistant answers with no AI service (basic mode). Run against a LOCAL site:
//   node scripts/check-basic.mjs
const SITE = process.env.SITE ?? "http://localhost:3100";
if (!/localhost|127\.0\.0\.1/.test(SITE)) throw new Error("Local site only.");
let failures = 0, n = 0;
async function ask(message) {
  // Each question comes from a different address, so that the hourly limit is not met.
  const r = await fetch(`${SITE}/api/assistant`, { method: "POST", headers: { "content-type": "application/json", origin: SITE, "x-forwarded-for": `198.51.100.${++n}`, "x-vercel-ip-country": "NG" }, body: JSON.stringify({ action: "message", message }) });
  return JSON.parse((await r.text()).trim().split("\n").at(-1)).reply ?? "";
}
async function expect(question, good) {
  const answer = await ask(question);
  const pass = good(answer);
  if (!pass) failures++;
  console.log(pass ? "ok  " : "FAIL", question, pass ? "" : `\n     ${answer}`);
}

await expect("Which companies do you have in Ghana?", (a) => a.includes("ghana@afcott.com") && a.includes("ghana@fishnfeeds.com") && !/^Yes/.test(a));
await expect("Which companies do you have in Nigeria?", (a) => ["sunola.net", "contactus@afcott.com", "contact@konceptautos.com", "0701 655 5555"].every((x) => a.includes(x)) && !/^Yes/.test(a));
await expect("Do you have an office in Ghana?", (a) => a.startsWith("Yes"));
for (const brand of ["Isuzu trucks", "Foton", "Soueast cars", "Tata trucks", "BAIC", "Arcfox cars", "Sinotruk", "Hero motorcycles", "Mahindra tractors", "Bridgestone tyres"])
  await expect(`Do you sell ${brand}?`, (a) => a.startsWith("Yes") && a.includes(brand.split(" ")[0]));
await expect("Do you sell Isuzu trucks?", (a) => a.includes("Koncept Autocentre") && a.includes("0701 655 5555") && a.includes("isuzu-nigeria.com"));
await expect("Tell me about your insurance business", (a) => /group's insurance programme/.test(a) && !/partner/i.test(a));
await expect("Where are you in Dubai?", (a) => a.includes("dubai@afriventures.com") && !/JAFZA/.test(a));
await expect("What is your phone number?", (a) => !a.includes("0701 655 5555"));
console.log(`${failures} failures`);
process.exit(failures ? 1 : 0);
