import Link from "next/link";
import type { Section } from "@/content/types";
import styles from "./Sections.module.css";

export function Words({ section }: { section: Section }) {
  return (
    <>
      {section.text?.map((t) => <p key={t}>{t}</p>)}
      {section.list ? (
        <>
          <h3>{section.list.title}</h3>
          <ul className={styles.list}>
            {section.list.items.map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ul>
        </>
      ) : null}
      {section.link ? (
        <Link href={section.link.href} className="more">
          {section.link.label}
        </Link>
      ) : null}
    </>
  );
}
