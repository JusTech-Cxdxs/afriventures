import "server-only";
import { realNumber } from "@/lib/phone";
import type { SiteContent } from "@/content/types";
import { type SearchEntry, searchEntries } from "@/lib/search";

/** Only what is published on the site: the assistant knows nothing else. */

const STOP = new Set("the a an and or of to for in on with is are do does can i you we my our your it this that what how which about me have has be there any".split(" "));
// British and American spellings match ("fertiliser", "fertilizer").
const wordsOf = (s: string) => s.toLowerCase().replace(/z/g, "s").replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w));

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
  const near = (a: string, b: string) => a === b || (a.length > 3 && b.length > 3 && (a.startsWith(b) || b.startsWith(a)));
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

export const written = (entries: SearchEntry[]) => entries.map((e) => `## ${e.title} (${e.page}) - ${e.href}\n${e.text.slice(0, 900)}`).join("\n\n");

/** The facts sent with every question. */
export function core(content: SiteContent) {
  const { company, contactPage, businessPages, companyPages, offices, news } = content;
  const jobs = open(content);
  return [
    `COMPANY: ${company.name}. ${company.tagline}. ${company.groupLine}.`,
    `CONTACT: email ${company.email}; ${realNumber(company.whatsapp) ? `WhatsApp ${company.whatsapp}; ` : ""}${realNumber(company.phone) ? `phone ${company.phone}; ` : "no phone number is published yet; "}address ${company.address}; hours ${company.hours}. Contact page: /contact`,
    `BUSINESSES:\n${businessPages.map((p) => `- ${p.title} (/${p.slug}): ${p.intro}`).join("\n")}`,
    `OTHER PAGES:\n${companyPages.map((p) => `- ${p.title} (/${p.slug}): ${p.intro}`).join("\n")}\n- News (/news)\n- Contact (/contact)\n- Privacy notice (/privacy)`,
    `TEAMS A VISITOR CAN WRITE TO:\n${contactPage.teams.map((t) => `- ${t.who} (/contact#${t.id}): ${t.text}`).join("\n")}`,
    `OFFICES AND COMPANIES:\n${offices.countries.map((c) => `- ${c.name}: ${c.companies.map((x) => x.name).join(", ")}`).join("\n")}`,
    `LATEST NEWS:\n${news.articles.slice(0, 8).map((a) => `- ${a.title} (/news/${a.slug}): ${a.summary}`).join("\n") || "- none"}`,
    `JOB OPENINGS NOW:\n${jobs.map((j) => `- ${j.title}, ${j.location} (/careers)`).join("\n") || "- none are listed. A CV can still be sent at /contact#careers"}`,
  ].join("\n\n");
}
