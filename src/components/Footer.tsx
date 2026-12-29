import Image from "next/image";
import Link from "next/link";
import type { Link as L, SiteContent } from "@/content/types";
import { CookieSettings } from "./Cookies";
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

type Props = { company: SiteContent["company"]; footer: SiteContent["footer"]; cookieLabel: string };

export function Footer({ company, footer, cookieLabel }: Props) {
  return (
    <footer className={styles.footer}>
      <div className={styles.banner}>
        <p className="wrap" data-reveal>
          {company.tagline}
        </p>
      </div>
      <div className={`wrap ${styles.grid}`}>
        <div data-reveal>
          <Image src="/brand/logo-on-dark.png" alt={company.name} width={220} height={52} className={styles.logo} />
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
        <ul>
          {footer.legal.map((l) => (
            <li key={l.href}>
              <Link href={l.href}>{l.label}</Link>
            </li>
          ))}
          <li>
            <CookieSettings label={cookieLabel} />
          </li>
          <li>
            <a href="#top">{footer.top} ↑</a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
