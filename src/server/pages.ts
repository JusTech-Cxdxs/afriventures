import "server-only";
import { builtIn } from "@/content";
import type { ContentPage } from "@/content/types";
import type { Path } from "@/lib/at";
import { getAt } from "@/lib/at";
import type { Area } from "@/lib/roles";
import { readSection, type SectionName } from "./content";

// The site as visitors know it: its pages, and the parts of each in the order they appear.

export type Part = { title: string; section: SectionName; path: Path; pick?: string[]; note?: string };
export type Page = { title: string; href: string; area: Area; note?: string; parts: Part[] };

// The openings come first; the words around them, which seldom change, come last.
const part = (title: string, section: SectionName, path: Path = [], extra: Partial<Part> = {}): Part => ({ title, section, path, ...extra });
const JOBS = [part("Job openings", "jobs", [], { pick: ["openings"] }), part("Wording", "jobs", [], { pick: ["title", "closing", "apply"] })];

/** What the menu at the top of the website calls a page. */
const menuName = (href: string) => Object.values(builtIn("en").header as object).find((v) => (v as { href?: string })?.href === href)?.label as string | undefined;

const contentPage = (section: "businessPages" | "companyPages", i: number, p: ContentPage, extra: Part[] = []): Page => ({
  title: menuName(`/${p.slug}`) ?? p.title,
  href: `/${p.slug}`,
  area: "pages",
  parts: [
    part("Top of the page: heading and pictures", section, [i], { pick: ["family", "title", "description", "intro", "hero"] }),
    part("Sections, in the order of the page", section, [i, "sections"]),
    ...(p.where ? [part("Where this business works", section, [i], { pick: ["where"] })] : []),
    ...extra,
    part("Closing contact box", section, [i, "contact"]),
  ],
});

const HOME: [string, Part[]][] = [
  ["opening", [part("Opening slider", "home", ["opening"])]],
  ["figures", [part("Figures under the opening", "home", ["figures"])]],
  ["businesses", [part("Our businesses", "home", ["businesses"])]],
  ["companies", [part("Our companies", "home", ["companies"])]],
  ["brands", [part("Vehicle brands: heading", "home", ["brands"]), part("Vehicle brands and their films", "brands"), part("Partner logos", "logos", ["partners"])]],
  ["map", [part("Where we work: the map", "home", ["map"])]],
  ["film", [part("Corporate film and heritage", "home", ["film"]), part("Corporate video", "film")]],
  ["impact", [part("Impact", "home", ["impact"])]],
  ["news", [part("Latest news: heading", "news", [], { pick: ["title", "homeText", "all", "read"], note: "The articles themselves are written under News." })]],
  ["join", [part("Work with us", "home", ["join"])]],
];

export function pages(): Record<string, Page> {
  const base = builtIn("en");
  const out: Record<string, Page> = {
    home: { title: "Home", href: "/", area: "pages", parts: [part("Order of the homepage: move and hide its blocks", "home", ["layout"]), ...HOME.flatMap(([, parts]) => parts)] },
  };
  base.companyPages.forEach((p, i) => {
    if (p.slug === "about") out.about = contentPage("companyPages", i, p);
  });
  base.businessPages.forEach((p, i) => (out[p.slug] = contentPage("businessPages", i, p, [part("Small labels on business pages", "businessLabels")])));
  base.companyPages.forEach((p, i) => {
    if (p.slug === "about") return;
    const jobs = p.slug === "careers" ? JOBS : [];
    out[p.slug] = contentPage("companyPages", i, p, jobs);
  });
  out.news = { title: "News", href: "/news", area: "pages", note: "Articles are written under News. Here are the words around them.", parts: [part("Words of the news pages", "news")] };
  out.contact = { title: "Contact", href: "/contact", area: "pages", note: "Email addresses, phones and office addresses of each team are under Teams and addresses.", parts: [part("Top of the page", "contactPage", [], { pick: ["title", "description", "intro", "action", "emailAction", "callAction", "picture"] }), part("Teams as visitors see them", "contactPage", ["teams"]), part("The form", "contactPage", ["form"])] };
  out.legal = { title: "Legal", href: "/privacy", area: "pages", parts: base.legalPages.map((p, i) => part(p.title, "legalPages", [i])) };
  out.site = {
    title: "Whole site",
    href: "/",
    area: "pages",
    note: "What appears on every page.",
    parts: [
      part("Company details, social links and tagline", "company"),
      part("Welcome screen", "welcome"),
      part("The assistant's words", "chat"),
      part("Header", "header"),
      part("Footer", "footer"),
      part("Cookie notice", "cookies"),
      part("Search", "search"),
      part("Picture slider labels", "slider"),
      part("Light and dark switch", "theme"),
      part("Language menu", "language"),
      part("Page not found", "notFound"),
    ],
  };
  // The same parts, gathered under their own entries of the side menu.
  out.logos = { title: "Logos and certifications", href: "/", area: "logos", note: "Tick “Hidden” to take a logo or certification off the website at once.", parts: [part("Partner logos", "logos", ["partners"]), part("Certifications", "logos", ["certifications"]), part("Community logos", "logos", ["community"])] };
  out.companies = { title: "Companies and offices", href: "/contact", area: "companies", note: "Every address, number, email and opening hour here is to confirm with the client until its box “The client has confirmed these details” is ticked. An empty field is not shown. The office a visitor sees is that of their country; the general contact is for everyone else.", parts: [part("Companies and offices by country", "offices"), part("General contact, tagline and social links", "company"), part("Our companies (homepage cards)", "home", ["companies"])] };
  out.menus = { title: "Menus and footer", href: "/", area: "menus", parts: [part("Header", "header"), part("Menu under Our businesses", "menu"), part("Footer", "footer")] };
  out.jobs = { title: "Job openings", href: "/careers", area: "jobs", note: "An opening is shown until its closing date. Applications arrive under Enquiries → CVs.", parts: JOBS };
  return out;
}

/** The pages listed under Pages. */
export const SITE_PAGES = () => Object.entries(pages()).filter(([, p]) => p.area === "pages");

function firstPicture(value: unknown): string {
  if (typeof value === "string") return /^\/(images|brands|opening|logos|uploads)\/.+\.(jpg|jpeg|png|webp)$/.test(value) || (value.startsWith("/logos/") && value.endsWith(".svg")) ? value : "";
  for (const v of Object.values(value && typeof value === "object" ? value : {})) {
    const found = firstPicture(v);
    if (found) return found;
  }
  return "";
}

/** A small picture for a part, from what it holds. */
export async function thumbnail(p: Part) {
  return firstPicture(getAt((await readSection(p.section)).value, p.path, p.pick));
}
