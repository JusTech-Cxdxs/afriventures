import Link from "next/link";
import type { SiteContent } from "@/content/types";
import styles from "./Jobs.module.css";

/** Job openings still open today. */
export function Jobs({ jobs }: { jobs: SiteContent["jobs"] }) {
  const today = new Date().toISOString().slice(0, 10);
  const open = jobs.openings.filter((j) => j.title && (!j.closes || j.closes >= today));
  if (!open.length) return null;
  return (
    <section className="section" id="openings">
      <div className="wrap">
        <h2>{jobs.title}</h2>
        <ul className={styles.list}>
          {open.map((j) => (
            <li key={`${j.title} ${j.location}`}>
              <h3>{j.title}</h3>
              <p className={styles.meta}>
                {[j.location, j.closes && `${jobs.closing} ${new Date(j.closes).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}`].filter(Boolean).join(" · ")}
              </p>
              <p>{j.text}</p>
              <Link className="button" href="/contact#careers">
                {jobs.apply}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
