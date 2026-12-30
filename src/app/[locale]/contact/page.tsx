import { connection } from "next/server";
import { Breadcrumb } from "@/components/Breadcrumb";
import type { Metadata } from "next";
import { Icon } from "@/components/Icon";
import { ContactForm } from "@/components/page/ContactForm";
import { PageHero } from "@/components/page/PageHero";
import { getContent } from "@/content";
import { realNumber } from "@/lib/phone";
import { publicContacts } from "@/server/settings";
import styles from "./contact.module.css";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { contactPage } = await getContent((await params).locale);
  return { title: contactPage.title, description: contactPage.description };
}

export default async function Contact({ params }: Props) {
  // Read on each visit: whether the form is shown depends on the server it runs on, not on where it was built.
  await connection();
  const { contactPage, company, header, offices, businessPages } = await getContent((await params).locale);
  // A phone number and address are shown for a team once they are entered in the admin.
  const details = await publicContacts();
  return (
    <>
      <PageHero pictures={[contactPage.picture]}>
        <Breadcrumb label={header.breadcrumb} trail={[header.start]} current={contactPage.title} />
        <h1>{contactPage.title}</h1>
        <p className="lead">{contactPage.intro}</p>
        <ul className={styles.reach}>
          <li>
            <a href={`mailto:${company.email}`}>
              <Icon name="contact" size={20} />
              {contactPage.emailAction}
            </a>
          </li>
          {company.phone ? (
            <li>
              {realNumber(company.phone) ? (
                <a href={`tel:${company.phone.replace(/[^+\d]/g, "")}`}>
                  <Icon name="phone" size={20} />
                  {contactPage.callAction}
                </a>
              ) : (
                <span>
                  <Icon name="phone" size={20} />
                  {company.phone}
                </span>
              )}
            </li>
          ) : null}
          {realNumber(company.whatsapp) ? (
            <li>
              <a href={`https://wa.me/${company.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener">
                <Icon name="whatsapp" size={20} />
                WhatsApp
              </a>
            </li>
          ) : null}
        </ul>
        {company.address || company.hours ? (
          <div className={styles.facts}>
            {company.address ? (
              <p>
                <Icon name="pin" size={18} />
                {company.address}
              </p>
            ) : null}
            {company.hours ? (
              <p>
                <Icon name="clock" size={18} />
                {company.hours}
              </p>
            ) : null}
          </div>
        ) : null}
      </PageHero>
      <div className={`wrap section ${styles.layout}`}>
        {/* The form needs the database; until there is one, its place says how to write. */}
        {process.env.DATABASE_URL ? (
          <ContactForm
            teams={contactPage.teams}
            labels={contactPage.form}
            countries={offices.countries.map((c) => c.name)}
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
          <ul>
            {offices.countries.map((c) => (
              <li key={c.code}>
                <h3>{c.name}</h3>
                <ul>
                  {c.companies.map((x) => (
                    <li key={x.name}>
                      <strong>{x.name}</strong>
                      <a href={`mailto:${x.email}`}>{x.email}</a>
                    </li>
                  ))}
                </ul>
                {c.address ? <p>{c.address}</p> : null}
                {c.phone ? <p><a href={`tel:${c.phone.replace(/\s/g, "")}`}>{c.phone}</a></p> : null}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
