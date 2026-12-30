import type { PlatformInfo } from "@/lib/platform";
import { PoweredByEjo } from "@/components/ejo/PoweredByEjo";
import styles from "./AuthShell.module.css";
import { ThemeToggle } from "./ThemeToggle";
import { Wordmark } from "./Wordmark";

const ROLES = ["Management", "Agriculture", "Mobility", "Other Ventures", "Human resources", "Marketing", "IT"];
const PROMISES = ["Access follows your role", "Every action on the activity log", "Sessions end when access ends", "Locked after repeated failed sign-ins"];

const modules = (assistant: string) => [
  { title: "Enquiries and CVs", text: "Customers, suppliers, partnerships and applications, each with a reference.", d: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" },
  { title: "News", text: "Articles with pictures and films, from draft to published.", d: "M4 4h16v16H4zM8 8h8M8 12h8M8 16h5" },
  { title: "Pages and media", text: "Every word, picture and film on the website.", d: "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.5 9.5h.01" },
  { title: "Companies and brands", text: "Offices, logos, certifications and vehicle brands.", d: "M5 21V4h10v17M15 9h4v12M3 21h18M8 8h4M8 12h4M8 16h4" },
  { title: "Visitors", text: "Who comes, from where and what they read, with consent.", d: "M3 3v18h18M7 15l4-4 3 3 5-6" },
  { title: `${assistant}, the assistant`, text: "Answers visitors, takes messages and hands over to people.", d: "M12 3l1.9 4.6L18.5 9l-4.6 1.9L12 15.5l-1.9-4.6L5.5 9l4.6-1.4zM19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" },
];

/** The staff sign-in frame of the platform: what the dashboard does on the left, the form on the right. */
export function AuthShell({ platform, assistant, title, subtitle, children }: { platform: PlatformInfo; assistant: string; title: string; subtitle?: string; children: React.ReactNode }) {
  const year = new Date().getFullYear();
  return (
    <main className={styles.shell}>
      <section className={styles.panel} aria-label="Afri Ventures">
        <div className={styles.mesh} aria-hidden />
        <div className={styles.blur} aria-hidden />
        <div className={`${styles.rise} ${styles.top}`}>
          <Wordmark size="lg" onDark />
          <span className={styles.chip}>Staff dashboard</span>
        </div>

        <div className={`${styles.rise} ${styles.middle}`}>
          <p className={styles.kicker}>Website and enquiry desk</p>
          <h2>Everything the website does, in one place.</h2>
          <ul className={styles.modules}>
            {modules(assistant).map((m) => (
              <li key={m.title}>
                <span className={styles.tile}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--ejo-accent)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d={m.d} />
                  </svg>
                </span>
                <span>
                  <strong>{m.title}</strong>
                  <small>{m.text}</small>
                </span>
              </li>
            ))}
          </ul>
          <div className={styles.built}>
            <p>Built for</p>
            <p className={styles.roles}>
              {ROLES.map((r) => (
                <span key={r}>{r}</span>
              ))}
            </p>
          </div>
          <ul className={styles.promises}>
            {PROMISES.map((p) => (
              <li key={p}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--ejo-accent)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M5 12l5 5 9-10" />
                </svg>
                {p}
              </li>
            ))}
          </ul>
        </div>

        <div className={`${styles.rise} ${styles.foot}`}>
          <PoweredByEjo info={platform} tone="onDark" size="lg" />
          <p>© {year} Afri Ventures</p>
        </div>
      </section>

      <section className={styles.side}>
        <div className={styles.bar}>
          <div className={styles.phone}>
            <Wordmark />
          </div>
          <div>
            <ThemeToggle />
          </div>
        </div>
        <div className={styles.center}>
          <div className={styles.form}>
            <h1>{title}</h1>
            {subtitle ? <p className={styles.sub}>{subtitle}</p> : null}
            <div className={styles.body}>{children}</div>
          </div>
        </div>
        <div className={styles.below}>
          <p>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <rect x="4" y="11" width="16" height="10" rx="2" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4" />
            </svg>
            Staff only. Access follows your role and every action is recorded.
          </p>
          {platform.supportEmail || platform.supportPhone ? (
            <p>
              <span>
                Can&apos;t sign in? Ask your administrator, or contact {platform.name} support
                {platform.supportEmail ? <> at <a href={`mailto:${platform.supportEmail}`}>{platform.supportEmail}</a></> : null}
                {platform.supportPhone ? <>{platform.supportEmail ? " or " : " on "}<a href={`tel:${platform.supportPhone.replace(/[^\d+]/g, "")}`}>{platform.supportPhone}</a></> : null}.
              </span>
            </p>
          ) : null}
          <div className={styles.phone}>
            <PoweredByEjo info={platform} />
          </div>
        </div>
      </section>
    </main>
  );
}
