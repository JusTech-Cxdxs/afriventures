import type { OfficeCountry, SiteContent } from "@/content/types";

/**
 * Which office a visitor is shown, in one place for the contact page, the assistant and the emails:
 * the country the visitor chose; if none, the country of the connection; if there is no office there,
 * the general contact, which has no street address. One country's address is never given to another.
 */
export type Office = { code: string; country: string; company: string; address: string; phone: string; whatsapp: string; email: string; hours: string };

/** How a choice of "none of these" is written, whatever the words of the form. */
export const ELSEWHERE = "other";

const bare = (s: string) => s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[’‘]/g, "'").trim().toLowerCase();

/** A country by its name or its two-letter code. */
export const countryOf = (content: SiteContent, where: string): OfficeCountry | undefined =>
  where ? content.offices.countries.find((c) => c.code === where.toUpperCase() || bare(c.name) === bare(where)) : undefined;

export function general(content: SiteContent): Office {
  return { code: "", country: "", company: content.company.name, address: "", phone: "", whatsapp: "", email: content.company.email, hours: "" };
}

export function officeOf(content: SiteContent, c: OfficeCountry): Office {
  // Nigeria is where the group writes as Afri Ventures; elsewhere the company of that country.
  const home = c.code === "NG";
  const first = c.companies[0];
  return {
    code: c.code,
    country: c.name,
    company: home || !first ? content.company.name : first.name,
    address: c.address ?? "",
    phone: c.phone ?? "",
    whatsapp: c.whatsapp ?? "",
    email: c.email || (home ? "" : first?.email) || content.company.email,
    hours: c.hours ?? "",
  };
}

export function officeFor(content: SiteContent, chosen = "", connection = ""): Office {
  const found = countryOf(content, chosen || connection);
  return found ? officeOf(content, found) : general(content);
}

/** The address with its country, once; or only the country where no street address is published. */
export const addressLine = (o: Office) => (!o.address ? o.country : bare(o.address).includes(bare(o.country)) ? o.address : `${o.address}, ${o.country}`);
