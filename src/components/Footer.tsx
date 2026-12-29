import Image from "next/image";
import Link from "next/link";
import type { Link as L, SiteContent } from "@/content/types";
import styles from "./Footer.module.css";

function Column({ title, links }: { title: string; links: L[] }) {
  return (
    <div>
      <p className={styles.heading}>{title}</p>
      <ul>
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href}>{l.label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Footer({ company, footer }: { company: SiteContent["company"]; footer: SiteContent["footer"] }) {
  return (
    <footer className={styles.footer}>
      <div className={`wrap ${styles.grid}`}>
        <div>
          <Image src="/brand/logo-on-dark.png" alt={`${company.name}: ${company.tagline}`} width={220} height={52} className={styles.logo} />
        </div>
        <Column title={footer.businessesHeading} links={footer.businesses} />
        <Column title={footer.companyHeading} links={footer.company} />
        <div>
          <p className={styles.heading}>{footer.contactHeading}</p>
          <ul>
            <li>
              <a href={`mailto:${company.email}`}>{company.email}</a>
            </li>
            <li>{company.website}</li>
          </ul>
        </div>
      </div>
      <div className={`wrap ${styles.legal}`}>
        <p>{footer.copyright}</p>
        <Link href={footer.privacy.href}>{footer.privacy.label}</Link>
      </div>
    </footer>
  );
}
