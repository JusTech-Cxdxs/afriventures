import { Breadcrumb } from "@/components/Breadcrumb";
import type { Metadata } from "next";
import { PageHero } from "@/components/page/PageHero";
import { getContent } from "@/content";
import styles from "./contact.module.css";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { contactPage } = getContent((await params).locale);
  return { title: contactPage.title, description: contactPage.description };
}

export default async function Contact({ params }: Props) {
  const { contactPage, company, header } = getContent((await params).locale);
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
      <ul className={styles.teams}>
        {contactPage.teams.map((t) => (
          <li key={t.id} id={t.id}>
            <h2>{t.who}</h2>
            <p>{t.text}</p>
            <a className="more" href={`mailto:${company.email}?subject=${encodeURIComponent(`Website enquiry: ${t.who}`)}`}>
              {contactPage.action}
            </a>
          </li>
        ))}
      </ul>
      </div>
    </>
  );
}
