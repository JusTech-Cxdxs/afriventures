import Image from "next/image";
import Link from "next/link";
import type { Link as L, SiteContent } from "@/content/types";
import { BrandLogo } from "./BrandLogo";
import { CookieSettings } from "./Cookies";
import { FooterGlobe } from "./FooterGlobe";
import styles from "./Footer.module.css";
import { Year } from "./Year";

const icons = {
  phone: <path d="M6.5 3h3l1.5 4.5-2 1.5a12 12 0 0 0 6 6l1.500-2 4.500 1.500v3A2.500 2.500 0 0 1 18.500 20 15.500 15.500 0 0 1 4 5.500 2.500 2.500 0 0 1 6.500 3Z" />,
  whatsapp: <path d="M3.5 20.500 5 16a8.500 8.500 0 1 1 3.200 3.100ZM9 8.500c-.5 2.5 3.500 6.800 6.500 6.500l.8-1.6-2.300-1.100-.9 1c-1.300-.4-2.600-1.800-3-3l1-.9-1.100-2.300Z" />,
  email: <path d="M3 6h18v12H3zM3 7l9 7 9-7" />,
  address: <path d="M12 21s7-6 7-11.500a7 7 0 0 0-14 0C5 15 12 21 12 21Zm0-9a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z" />,
  hours: <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-14v5l3.500 2" />,
  website: <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18" />,
  LinkedIn: <path d="M6.500 10v8M6.500 6.200v.1M11 18v-8M11 13.500c0-2 1.300-3.500 3.200-3.500S17.500 11.500 17.500 14v4" />,
  Facebook: <path d="M14.500 21v-8h2.800l.4-3h-3.200V8.200c0-1 .4-1.700 1.800-1.700h1.500V3.800c-.5-.1-1.400-.2-2.300-.2-2.400 0-3.900 1.4-3.900 4V10H9v3h2.600v8" />,
  Instagram: <path d="M7.500 3.500h9a4 4 0 0 1 4 4v9a4 4 0 0 1-4 4h-9a4 4 0 0 1-4-4v-9a4 4 0 0 1 4-4ZM12 15.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7ZM17 7v.1" />,
  X: <path d="m4 4 12 16h4L8 4ZM4 20l6.500-7M20 4l-6.500 7" />,
  YouTube: <path d="M3 8c0-1.500 1-2.500 2.500-2.500h13C20 5.500 21 6.500 21 8v8c0 1.500-1 2.500-2.500 2.500h-13C4 18.500 3 17.500 3 16ZM10 9l5 3-5 3Z" />,
};

const Icon = ({ name }: { name: keyof typeof icons }) => (
  <svg viewBox="0 0 24 24" aria-hidden>
    {icons[name]}
  </svg>
);

function Column({ title, links }: { title: string; links: L[] }) {
  return (
    <div className={styles.column}>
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
  // A row with nothing entered yet is left out.
  const rows = (
    [
      ["phone", company.phone, `tel:${company.phone.replace(/[^+\d]/g, "")}`],
      ["whatsapp", company.whatsapp && "WhatsApp", `https://wa.me/${company.whatsapp.replace(/\D/g, "")}`],
      ["email", company.email, `mailto:${company.email}`],
      ["website", company.website, ""],
      ["address", company.address, ""],
      ["hours", company.hours, ""],
    ] as const
  ).filter(([, text]) => text);
  const social = company.social.filter((s) => s.href);

  return (
    <footer className={styles.footer}>
      <div className={styles.banner}>
        <FooterGlobe className={styles.globe} />
        <p className="wrap">
          <span>{company.tagline}</span>
        </p>
      </div>
      <div className={`wrap ${styles.grid}`}>
        <div className={styles.brand}>
          <Link href="/" className={styles.home}>
            <Image src="/brand/logo-on-dark.png" alt={company.name} width={220} height={52} className={styles.logo} quality={90} />
          </Link>
          <p>{footer.line}</p>
          <p className={styles.pill}>{company.groupLine}</p>
          {social.length ? (
            <ul className={styles.social}>
              {social.map((s) => (
                <li key={s.name}>
                  <a href={s.href} aria-label={s.name} target="_blank" rel="noopener noreferrer">
                    <Icon name={s.name} />
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <Column title={footer.businessesHeading} links={footer.businesses} />
        <Column title={footer.companyHeading} links={footer.company} />
        <div className={styles.contact}>
          <p className={styles.heading}>{footer.contactHeading}</p>
          <ul>
            {rows.map(([icon, text, href]) => (
              <li key={icon}>
                {href ? (
                  <a href={href}>
                    <span className={styles.icon}>
                      <Icon name={icon} />
                    </span>
                    {text}
                  </a>
                ) : (
                  <span>
                    <span className={styles.icon}>
                      <Icon name={icon} />
                    </span>
                    {text}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className={`wrap ${styles.brands}`}>
        <p className={styles.heading}>{footer.brandsTitle}</p>
        <ul>
          {footer.brands.map((b) => (
            <li key={b.name}>
              <Link href="/mobility-solutions#brands">
                <BrandLogo id={b.logo} name={b.name} />
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className={`wrap ${styles.legal}`}>
        <p>
          © <Year built={new Date().getFullYear()} /> {footer.copyright}
        </p>
        <ul>
          {footer.legal.map((l) => (
            <li key={l.href}>
              <Link href={l.href}>{l.label}</Link>
              {l.href === "/cookies" ? <CookieSettings label={cookieLabel} /> : null}
            </li>
          ))}
          <li>
            <a href="#top">{footer.top} ↑</a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
