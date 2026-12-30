import "server-only";
import { addressLine, type Office, officeFor, officeOf } from "@/lib/office";
import { realNumber } from "@/lib/phone";
import type { SiteContent } from "@/content/types";
import { type SearchEntry, searchEntries } from "@/lib/search";
import { near, wordsOf } from "./words";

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
export function core(content: SiteContent, country = "") {
  const { company, contactPage, businessPages, offices, brands } = content;
  const jobs = open(content);
  return [
    `${company.name}: ${company.tagline}. ${company.groupLine}.`,
    ...contactFacts(content, country),
    `Businesses:\n${businessPages.map((p) => `- ${p.title} (/${p.slug}): ${first(p.intro)}`).join("\n")}`,
    `Vehicle brands: ${vehicleBrands(content).join(", ")} (/mobility-solutions)`,
    ...(businessPages.find((p) => p.slug === "mobility-solutions")?.sections.flatMap((x) => x.items ?? []) ?? [])
      .filter((x) => x.logos?.length && x.title)
      .map((x) => `${x.title} (/mobility-solutions): ${x.logos!.join(", ")}`),
    `Certifications (/esg): ${content.logos.certifications.filter((c) => !c.hidden).map((c) => c.name).join(", ")}`,
    `Offices and companies in: ${offices.countries.map((c) => c.name).join(", ")} (/contact). This is not a list of where it buys or sells.`,
    `Pages: /about, /esg, /news, /careers, /privacy. Teams: ${contactPage.teams.map((t) => `/contact#${t.id} ${t.who}`).join("; ")}`,
    `Job openings now: ${jobs.map((j) => `${j.title}, ${j.location}`).join("; ") || "none listed; a CV can be sent at /contact#careers"}`,
  ].join("\n");
}

export const openJobs = open;

const described = (o: Office) =>
  [o.company, o.email, o.address ? addressLine(o) : "no street address published", realNumber(o.phone) ? `phone ${o.phone}` : "no phone number published", realNumber(o.whatsapp) ? `WhatsApp ${o.whatsapp}` : "", o.hours ? `open ${o.hours}` : ""].filter(Boolean).join(", ");

/** The visitor's own office, and the other published addresses, each with its country. */
function contactFacts(content: SiteContent, country: string) {
  const own = officeFor(content, country);
  const others = content.offices.countries.filter((c) => c.address && c.code !== own.code).map((c) => `${c.name}: ${described(officeOf(content, c))}`);
  return [
    `General contact: ${content.company.name}, ${content.company.email}. Page /contact`,
    own.country ? `The visitor's country is ${own.country}. Its office: ${described(own)}.` : "The visitor's country has no office or is not known: give the general email, or ask which country.",
    `Other addresses: ${others.join("; ")}. Asked for an address, give the visitor's office and name the other countries. Never give one country's address or number as another's.`,
  ];
}

/** Every vehicle brand the site names: those with films, and those listed on the Mobility page. */
export function vehicleBrands(content: SiteContent) {
  const listed = content.businessPages.find((p) => p.slug === "mobility-solutions")?.sections.filter((s) => s.layout === "brands").flatMap((s) => s.logos ?? []) ?? [];
  return [...new Set([...content.brands.map((b) => b.name), ...listed])];
}
