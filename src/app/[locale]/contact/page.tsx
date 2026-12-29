import { connection } from "next/server";
import { Breadcrumb } from "@/components/Breadcrumb";
import type { Metadata } from "next";
import { ContactForm } from "@/components/page/ContactForm";
import { PageHero } from "@/components/page/PageHero";
import { getContent } from "@/content";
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
  const { contactPage, company, header } = await getContent((await params).locale);
  // A phone number and address are shown for a team once they are entered in the admin.
  const details = await publicContacts();
  return (
    <>
      <PageHero pictures={[contactPage.picture]}>
        <Breadcrumb label={header.breadcrumb} trail={[header.start]} current={contactPage.title} />
        <h1>{contactPage.title}</h1>
        <p className="lead">{contactPage.intro}</p>
        <p>
          <a className={styles.address} href={`mailto:${company.email}`}>
            {company.email}
          </a>
        </p>
      </PageHero>
      <div className="wrap section">
        {/* The form needs the database: without one, the email links below serve. */}
        {process.env.DATABASE_URL ? <ContactForm teams={contactPage.teams} labels={contactPage.form} /> : null}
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
    </>
  );
}
