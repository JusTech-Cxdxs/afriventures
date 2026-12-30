import "server-only";
import { addressLine, type Office, officeFor, officeOf } from "@/lib/office";
import { realNumber } from "@/lib/phone";
import type { SiteContent } from "@/content/types";
import { type SearchEntry, searchEntries } from "@/lib/search";
import { near, plain, wordsOf } from "./words";

/** Only what is published on the site: the assistant knows nothing else. */

const open = (content: SiteContent) => {
  const today = new Date().toISOString().slice(0, 10);
  return content.jobs.openings.filter((j) => !j.closes || j.closes >= today);
};

function everything(content: SiteContent): SearchEntry[] {
  return [
    ...searchEntries(content),
    ...content.legalPages.flatMap((p) => p.sections.map((s): SearchEntry => ({ group: "pages", title: s.title, page: p.title, href: `/${p.slug}`, text: s.text.join(" ").replace(/\{(months|days)\}/g, "a set number of").replaceAll("{assistant}", "The assistant") }))),
    ...open(content).map((j): SearchEntry => ({ group: "pages", title: `Job: ${j.title}`, page: "Careers", href: "/careers", text: `${j.location}. ${j.text} Closes ${j.closes}. jobs vacancy career work` })),
  ];
}

/** The entries that best match what was asked. */
export function find(content: SiteContent, question: string, most: number): SearchEntry[] {
  const asked = wordsOf(question);
  return everything(content)
    .map((entry) => {
      const head = wordsOf(`${entry.title} ${entry.page}`);
      const body = new Set(wordsOf(entry.text));
      let score = 0;
      for (const w of asked) {
        if (head.some((h) => near(h, w))) score += 4;
        if (body.has(w)) score += 2;
        else if ([...body].some((b) => near(b, w))) score += 1;
      }
      return { entry, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, most)
    .map((x) => x.entry);
}

export const written = (entries: SearchEntry[]) => entries.map((e) => `## ${e.title} (${e.page}) - ${e.href}\n${e.text.slice(0, 450)}`).join("\n");

const first = (text: string) => text.split(/(?<=[.!?])\s/)[0].slice(0, 160);

/** The short facts sent with every question: little enough for a service with tight limits. */
export function core(content: SiteContent, country = "", asked = "") {
  const { company, contactPage, businessPages, offices, brands } = content;
  const jobs = open(content);
  return [
    `${company.name}: ${company.tagline}. ${company.groupLine}.`,
    ...contactFacts(content, country),
    // Asked about one country, or writing from it, every company there is named with its address for email.
    ...companiesIn(content, country, asked),
    `Businesses:\n${businessPages.map((p) => `- ${p.title} (/${p.slug}): ${first(p.intro)}`).join("\n")}`,
    `Vehicle brands, of all kinds: ${vehicleBrands(content).join(", ")} (/mobility-solutions)`,
    ...(businessPages.find((p) => p.slug === "mobility-solutions")?.sections.filter((x) => x.id === "commercial-vehicles" || x.id === "passenger-vehicles") ?? []).map((x) => `${x.title}: ${x.text?.[0] ?? ""}`),
    ...(businessPages.find((p) => p.slug === "mobility-solutions")?.sections.flatMap((x) => x.items ?? []) ?? [])
      .filter((x) => x.logos?.length && x.title)
      .map((x) => `${x.title} (/mobility-solutions): ${x.logos!.join(", ")}`),
    // Each place stands with what is done there, so that one is not told as another.
    `What is done where: ${businessPages.flatMap((p) => (p.where ?? []).map((w) => `${w.place}: ${w.what}`)).join("; ")}`,
    // The actions themselves, so that a question about one is not answered with another.
    ...(content.companyPages.find((p) => p.slug === "esg")?.sections.filter((x) => !x.hidden && (x.id === "environment" || x.id === "social")) ?? []).map((x) => `${x.title}, what we do (/esg): ${(x.list?.items ?? []).join("; ")}`),
    // Each certification stands with the part of the business whose page shows it.
    `Certifications (/esg): ${certified(content)}`,
    ...ownContacts(content).map((o) => `${o.brand ? `For ${o.brand}, ` : ""}${companyLine(o.company)}. These are ${o.company.name}'s own contacts: give them when asked about ${o.brand ?? "that company"}, never as those of ${company.name} or of ${o.country}.`),
    `The captive insurance company in the Isle of Man is the group's own and runs the group's insurance programme. Say that and no more about whom it covers or does not cover; never use the word partner when speaking of it.`,
    // Every country is named with its companies, so that none is ever denied. A long list is only counted.
    `Offices and companies, by country (/contact): ${offices.countries.map((c) => `${c.name}: ${c.companies.length > 2 ? `${c.companies.length} companies` : c.companies.map((x) => `${x.name} ${x.email}`).join(" and ")}`).join("; ")}. This is not a list of where it buys or sells.`,
    ...(businessPages.find((p) => p.slug === "agro-commodities")?.sections.filter((x) => x.id === "what-we-export") ?? []).map((x) => `${x.title} (/agro-commodities): ${x.items?.map((i) => i.title).join(", ")}`),
    `Pages: /about, /esg, /news, /careers, /privacy. Teams: ${contactPage.teams.map((t) => `/contact#${t.id} ${t.who}`).join("; ")}`,
    `Job openings now: ${jobs.map((j) => `${j.title}, ${j.location}`).join("; ") || "none listed; a CV can be sent at /contact#careers"}`,
  ].join("\n");
}

export const openJobs = open;

const host = (address: string) => address.replace(/^https?:\/\//, "").replace(/^www\./, "").split("/")[0].toLowerCase();

/** "Cashew Processing (Agro Processing): BRCGS Food Safety, Halal; Organic farming (Agro Inputs): …" */
function certified(content: SiteContent) {
  const shown = content.logos.certifications.filter((c) => !c.hidden);
  return content.businessPages
    .flatMap((p) => p.sections.filter((s) => !s.hidden && s.certificates?.length).map((s) => ({ where: `${s.title} (${p.title})`, names: shown.filter((c) => s.certificates!.includes(c.id ?? c.name) || s.certificates!.includes(c.name)).map((c) => c.name) })))
    .filter((x) => x.names.length)
    .map((x) => `${x.where}: ${x.names.join(", ")}`)
    .join("; ");
}

/** A company's own contacts, as published under its name. Its street address is left out until the client confirms it. */
export const companyLine = (c: SiteContent["offices"]["countries"][number]["companies"][number]) =>
  [c.name, c.email, c.phone ? `phone ${c.phone}` : "", c.whatsapp ? `WhatsApp ${c.whatsapp}` : "", c.website ?? ""].filter(Boolean).join(", ");

/** The companies with a telephone or website of their own, and the vehicle brand each one's website is for. */
export function ownContacts(content: SiteContent) {
  return content.offices.countries.flatMap((c) =>
    c.companies.filter((x) => x.phone || x.whatsapp || x.website).map((x) => ({ company: x, country: c.name, brand: x.website ? content.brands.find((b) => host(b.link.href) === host(x.website!))?.name : undefined })),
  );
}

const described = (o: Office) =>
  [o.company, o.email, o.address ? addressLine(o) : "no street address published", realNumber(o.phone) ? `phone ${o.phone}` : "no phone number published", realNumber(o.whatsapp) ? `WhatsApp ${o.whatsapp}` : "", o.hours ? `open ${o.hours}` : ""].filter(Boolean).join(", ");

/** Other words people use for a country or one of its cities. */
export const PLACES: Record<string, string> = { lagos: "NG", nigerian: "NG", douala: "CM", "ivory coast": "CI", abidjan: "CI", accra: "GH", nairobi: "KE", kenyan: "KE", blantyre: "MW", dubai: "AE", uae: "AE", emirates: "AE", mumbai: "IN", ghanaian: "GH", maputo: "MZ" };

/** The countries a sentence names, by their own name or another word for them. */
export function countriesNamed(content: SiteContent, text: string) {
  const q = ` ${plain(text)} `;
  return content.offices.countries.filter((c) => q.includes(` ${plain(c.name)} `) || Object.entries(PLACES).some(([word, code]) => code === c.code && q.includes(` ${word} `)));
}

function companiesIn(content: SiteContent, country: string, asked: string) {
  const named = countriesNamed(content, asked);
  const wanted = named.length ? named.slice(0, 2) : countriesNamed(content, country);
  return wanted.map((c) => `All our companies in ${c.name}: ${c.companies.map(companyLine).join("; ")}. Asked which companies are there, name every one with its email.`);
}

/** The visitor's own office, and the other published addresses, each with its country. */
function contactFacts(content: SiteContent, country: string) {
  const own = officeFor(content, country);
  const others = content.offices.countries.filter((c) => c.address && c.code !== own.code).map((c) => `${c.name}: ${described(officeOf(content, c))}`);
  return [
    `General contact: ${content.company.name}, ${content.company.email}. Page /contact`,
    own.country
      ? `The visitor's country is ${own.country}. Its office: ${described(own)}.`
      : "The visitor's country is NOT known. Until they name it, give no street address and no opening hours: give the general email and ask which country they are in.",
    `Addresses of particular countries, only for a visitor in that country or asking about it: ${others.join("; ")}. Asked for an address, give the visitor's office and name the other countries. Never give one country's address, hours or number as another's.`,
  ];
}

/** Every vehicle brand the site names: those with films, and those listed on the Mobility page. */
export function vehicleBrands(content: SiteContent) {
  const listed = content.businessPages.find((p) => p.slug === "mobility-solutions")?.sections.filter((s) => s.layout === "brands").flatMap((s) => s.logos ?? []) ?? [];
  return [...new Set([...content.brands.map((b) => b.name), ...listed])];
}
