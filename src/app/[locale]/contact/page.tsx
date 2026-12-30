import { connection } from "next/server";
import { Breadcrumb } from "@/components/Breadcrumb";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { NearestOffice } from "@/components/page/NearestOffice";
import { OfficeList } from "@/components/page/OfficeList";
import type { SiteContent } from "@/content/types";
import { PARTS } from "@/lib/kinds";
import { countryChoices } from "@/lib/countries";
import { countryOf, general, officeOf } from "@/lib/office";
import { connectionCountry } from "@/server/place";
import { Icon } from "@/components/Icon";
import { ContactForm } from "@/components/page/ContactForm";
import { PageHero } from "@/components/page/PageHero";
import { getContent } from "@/content";
import { realNumber } from "@/lib/phone";
import { publicContacts } from "@/server/settings";
import styles from "./contact.module.css";

type Props = { params: Promise<{ locale: string }> };

/** For search engines: the general contact, and each office that has a street address, with its own. */
function organisation(content: SiteContent) {
  const { company, offices } = content;
  const own = offices.countries.map((c) => officeOf(content, c)).filter((o) => o.address);
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Organization",
    name: company.name,
    email: company.email,
    subOrganization: own.map((o) => ({
      "@type": "Organization",
      name: o.company,
      email: o.email,
      ...(realNumber(o.phone) ? { telephone: o.phone } : {}),
      address: { "@type": "PostalAddress", streetAddress: o.address, addressCountry: o.code },
    })),
  }).replace(/</g, "\\u003c");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { contactPage } = await getContent((await params).locale);
  return { title: contactPage.title, description: contactPage.description };
}

export default async function Contact({ params }: Props) {
  // Read on each visit: whether the form is shown depends on the server it runs on, not on where it was built.
  await connection();
  const content = await getContent((await params).locale);
  const { contactPage, company, header, offices, businessPages } = content;
  // The office of the country the connection comes from, if any; the visitor can change it.
  const code = connectionCountry(await headers());
  const guess = countryOf(content, code)?.name ?? (code.length === 2 ? contactPage.form.elsewhere : "");
  const countries = countryChoices(offices.countries, contactPage.form.elsewhere);
  const parts = businessPages.find((p) => p.slug === "other-ventures")?.sections ?? [];
  // A phone number and address are shown for a team once they are entered in the admin.
  const details = await publicContacts();
  return (
    <>
      <PageHero pictures={[{ ...contactPage.picture, caption: "" }]}>
        <Breadcrumb label={header.breadcrumb} trail={[header.start]} current={contactPage.title} />
        <h1>{contactPage.title}</h1>
        <p className="lead">{contactPage.intro}</p>
        <NearestOffice
          offices={[general(content), ...offices.countries.map((c) => officeOf(content, c))]}
          countries={countries}
          guess={guess}
          words={{ ...contactPage.nearest, email: contactPage.emailAction, call: contactPage.callAction, noMatch: contactPage.form.noMatch, clear: contactPage.form.clear }}
          styles={styles}
        />
      </PageHero>
      <div className={`wrap section ${styles.layout}`}>
        {/* The form needs the database; until there is one, its place says how to write. */}
        {process.env.DATABASE_URL ? (
          <ContactForm
            teams={contactPage.teams}
            labels={contactPage.form}
            countries={countries}
            guess={guess}
            parts={PARTS.map((id) => ({ id, name: parts.find((s) => s.id === id)?.title ?? "" })).filter((x) => x.name)}
            businesses={businessPages.map((p) => ({ id: p.slug === "mobility-solutions" ? "mobility" : p.slug, name: p.title }))}
          />
        ) : (
          <div className={styles.offline} id="write">
            <h2>{contactPage.form.title}</h2>
            <p>{contactPage.form.offline}</p>
            <a className="button" href={`mailto:${company.email}`}>{company.email}</a>
          </div>
        )}
        <ul className={styles.teams}>
          {contactPage.teams.map((t) => (
            <li key={t.id} id={t.id}>
              <h2>{t.who}</h2>
              <p>{t.text}</p>
              {details[t.id]?.phone ? <p><a className="more" href={`tel:${details[t.id].phone.replace(/[^+\d]/g, "")}`}>{details[t.id].phone}</a></p> : null}
              {details[t.id]?.address ? <p>{details[t.id].address}</p> : null}
              <a className="more" href={process.env.DATABASE_URL ? `#${t.id}` : `mailto:${company.email}?subject=${encodeURIComponent(`Website enquiry: ${t.who}`)}`}>
                {contactPage.action}
              </a>
            </li>
          ))}
        </ul>
      </div>

      <section className={`section ${styles.offices}`} id="offices">
        <div className="wrap">
          <h2>{offices.title}</h2>
          <p className="lead">{offices.text}</p>
          <OfficeList
            offices={offices.countries.map((c) => ({ ...officeOf(content, c), companies: c.companies, also: countries.find((x) => x.value === c.name)?.also ?? [] }))}
            open={guess}
            words={{ find: offices.find, nothing: offices.nothing, write: offices.write, call: contactPage.callAction, clear: contactPage.form.clear }}
            email={company.email}
            styles={styles}
          />
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: organisation(content) }} />
    </>
  );
}
