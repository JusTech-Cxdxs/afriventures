// The companies and addresses the site comes with, compared with material/CONTACTS.md.
// Run: node scripts/check-contacts.mjs
import { readFileSync } from "node:fs";
import { offices } from "../src/content/en-offices.ts";

const md = readFileSync(new URL("../material/CONTACTS.md", import.meta.url), "utf8");
let failures = 0;
const ok = (good, what) => {
  if (!good) failures++;
  console.log(good ? "ok  " : "FAIL", what);
};

const rows = md.split("\n").filter((l) => /^\| [A-Z]/.test(l) && !l.startsWith("| Country")).map((l) => l.split("|").slice(1, -1).map((c) => c.trim()));
const emails = (text) => text.match(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g) ?? [];
const listed = new Set();
// Nigeria has one row for each company; the other countries one row for all.
const byCountry = new Map();
for (const [name, companies, given] of rows) {
  const at = byCountry.get(name) ?? [[], []];
  byCountry.set(name, [[...at[0], companies], [...at[1], given]]);
}
for (const [countryName, [rowsOfNames, rowsOfEmails]] of byCountry) {
  const companies = rowsOfNames.join("; ");
  const given = rowsOfEmails.join("; ");
  const country = offices.countries.find((c) => c.name.replace("’", "'") === countryName);
  ok(country, `${countryName} is on the site`);
  if (!country) continue;
  for (const c of country.companies) {
    ok(companies.includes(c.name), `${countryName}: ${c.name} is in CONTACTS.md`);
    ok(emails(given).includes(c.email), `${countryName}: ${c.name} has a listed email (${c.email})`);
    listed.add(`${countryName}/${c.name}`);
  }
  // Every company named in the row is on the site.
  for (const name of companies.replace(/\([^)]*\)(?=;|$)/g, "").split(/;|(?<=FZE) and /).map((n) => n.split(/ \(Isuzu\)| \(no address| \(both|, /)[0].trim()).filter((n) => /Limited|Ltd|Sarl|FZE|Lda/.test(n)))
    ok(country.companies.some((c) => name.startsWith(c.name) || c.name.startsWith(name)), `${countryName}: "${name}" is on the site`);
}
for (const c of offices.countries)
  for (const x of c.companies) ok(listed.has(`${c.name.replace("’", "'")}/${x.name}`), `${x.name} has its country's row`);

const all = offices.countries.flatMap((c) => c.companies);
const koncept = all.find((c) => c.name.startsWith("Koncept"));
ok(koncept.phone === "0701 655 5555" && koncept.website === "www.isuzu-nigeria.com" && md.includes(koncept.phone) && md.includes(koncept.website), "Koncept Autocentre has the telephone and website of its adverts");
ok(all.filter((c) => c.phone || c.whatsapp || c.website).length === 1, "no other company has a telephone or website of its own");
ok(all.filter((c) => c.address).map((c) => c.name).join() === "Mega Brands FZE,Trinity Ventures FZE", "only the two companies named have the JAFZA office");
ok(offices.countries.find((c) => c.code === "AE").address === "", "no street address for the United Arab Emirates as a whole");
for (const c of offices.countries.filter((c) => c.phone && c.code === "NG")) ok(c.phone === "+234 123 456 7890" && c.confirmed === false, "Nigeria: the placeholder number, marked to confirm");
console.log(`${failures} failures`);
process.exit(failures ? 1 : 0);
