import type { Item, Section, SiteContent } from "@/content/types";

export type SearchEntry = { title: string; page: string; href: string; text: string };

function words(s: Section | Item): string {
  if (!("layout" in s)) return s.text ?? "";
  return [
    s.figure ? `${s.figure.value} ${s.figure.text}` : "",
    ...(s.text ?? []),
    ...(s.list?.items ?? []),
    ...(s.certificates ?? []).map((c) => `${c.name} ${c.note}`),
    ...(s.steps ?? []).map((step) => `${step.title} ${step.text}`),
  ].join(" ");
}

/** Everything a visitor can search, taken from the same content the pages are built from. */
export function searchEntries(content: SiteContent): SearchEntry[] {
  const { home, businessPages, companyPages, contactPage, news, brands, company } = content;
  const front = (title: string, anchor: string, text: string[]): SearchEntry => ({
    title,
    page: company.name,
    href: `/${anchor}`,
    text: text.join(" "),
  });

  return [
    front(home.opening.slides[0].title, "", [...home.opening.slides.map((x) => `${x.title} ${x.text}`), ...home.figures.map((f) => `${f.value} ${f.label}`)]),
    front(home.businesses.title, "#businesses", home.businesses.cards.map((c) => `${c.title} ${c.text}`)),
    front(home.companies.title, "#companies", home.companies.cards.map((c) => `${c.title} ${c.text}`)),
    front(home.map.title, "#where-we-work", home.map.countries.flatMap((c) => [c.name, ...c.facts])),
    front(home.film.title, "#film", [home.film.text]),
    front(home.impact.eyebrow, "#impact", [home.impact.figure.value, home.impact.figure.text, ...home.impact.pillars.map((p) => `${p.title} ${p.text}`)]),
    front(home.brands.partnersTitle, "#brands", home.brands.partners.map((p) => p.name)),
    ...[...businessPages, ...companyPages].flatMap((p) => [
      { title: p.title, page: p.family, href: `/${p.slug}`, text: [p.intro, ...(p.where ?? []).map((w) => `${w.place} ${w.what}`)].join(" ") },
      ...p.sections
        .flatMap((s) => [s, ...(s.items ?? [])])
        .map((s) => ({ title: s.title, page: p.title, href: `/${p.slug}#${s.id}`, text: words(s) })),
    ]),
    ...contactPage.teams.map((t) => ({ title: t.who, page: contactPage.title, href: `/contact#${t.id}`, text: t.text })),
    ...news.articles.map((a) => ({ title: a.title, page: news.title, href: `/news/${a.slug}`, text: `${a.summary} ${a.text.join(" ")}` })),
    ...brands.map((b) => ({ title: b.name, page: "Mobility Solutions", href: `/mobility-solutions#${b.id}`, text: b.text })),
  ];
}
