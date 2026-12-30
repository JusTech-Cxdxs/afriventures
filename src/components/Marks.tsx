import Image from "next/image";
import { Icon } from "@/components/Icon";
import type { Certification, Logo, SiteContent } from "@/content/types";
import styles from "./Marks.module.css";

/** A logo in a box of one size, so that wide names sit lower and round or tall marks higher. */
export function Mark({ name, src, href }: { name: string; src: string; href?: string }) {
  const picture = <Image src={src} alt={name} width={360} height={144} sizes="200px" quality={90} className={styles.mark} />;
  return href ? (
    <a href={href} target="_blank" rel="noopener">
      {picture}
    </a>
  ) : (
    picture
  );
}

/** The entries pointed to that are still shown, in that order. */
const shown = <T extends Logo | Certification>(names: string[], all: T[]) => names.flatMap((n) => all.filter((e) => (e.id ?? e.name) === n && !e.hidden));

/** The logos that belong beside a topic. */
export function Marks({ names, logos, label }: { names?: string[]; logos: SiteContent["logos"]; label: string }) {
  const list = shown(names ?? [], [...logos.partners, ...logos.community]);
  if (!list.length) return null;
  return (
    <ul className={styles.row} aria-label={label}>
      {list.map((l) => (
        <li key={l.name}>
          <Mark {...l} />
        </li>
      ))}
    </ul>
  );
}

/** Certifications as equal cards: the mark, or a shield where none may be used, then the words. */
export function Certifications({ names, logos, label }: { names?: string[]; logos: SiteContent["logos"]; label: string }) {
  const list = shown(names ?? [], logos.certifications);
  if (!list.length) return null;
  return (
    <ul className={styles.certificates} aria-label={label} data-count={list.length}>
      {list.map((c) => (
        <li key={c.name}>
          <span className={styles.plate}>{c.mark ? <Mark name="" src={c.mark} /> : <Icon name="shield" size={44} />}</span>
          <strong>{c.href ? <a href={c.href} target="_blank" rel="noopener">{c.name}</a> : c.name}</strong>
          <span>{c.note}</span>
        </li>
      ))}
    </ul>
  );
}
