"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { MenuGroup, SiteContent } from "@/content/types";
import styles from "./Header.module.css";
import { Search } from "./Search";
import { ThemeSwitch } from "./ThemeSwitch";

function Columns({ group, onPick }: { group: MenuGroup; onPick: () => void }) {
  return group.sections.map((s) => (
    <div key={s.title ?? group.title}>
      {s.title ? <p className={styles.sub}>{s.title}</p> : null}
      <ul>
        {s.links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} onClick={onPick}>
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  ));
}

type Props = {
  header: SiteContent["header"];
  menu: MenuGroup[];
  groupLine: string;
  search: SiteContent["search"];
  searchIndex: string;
  theme: SiteContent["theme"];
};

export function Header({ header, menu, groupLine, search, searchIndex, theme }: Props) {
  const [panel, setPanel] = useState(false);
  const sheet = useRef<HTMLDialogElement>(null);
  const bar = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const path = usePathname();

  const close = () => {
    setPanel(false);
    sheet.current?.close();
  };

  useEffect(close, [path]);

  useEffect(() => {
    if (!panel) return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setPanel(false);
      trigger.current?.focus();
    };
    const outside = (e: PointerEvent) => !bar.current?.contains(e.target as Node) && setPanel(false);
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", outside);
    return () => {
      document.removeEventListener("keydown", key);
      document.removeEventListener("pointerdown", outside);
    };
  }, [panel]);

  const logo = (
    <>
      <Image src="/brand/logo.png" alt="" width={186} height={44} className={`${styles.logo} ${styles.onLight}`} loading="eager" />
      <Image src="/brand/logo-on-dark.png" alt="" width={186} height={44} className={`${styles.logo} ${styles.onDark}`} loading="eager" />
    </>
  );

  return (
    <>
      <div className={styles.strip}>
        <div className="wrap">
          <p>{groupLine}</p>
        </div>
      </div>
      <header className={styles.header} ref={bar}>
        <div className={`wrap ${styles.bar}`}>
          <Link href="/" className={styles.home} aria-label={header.home}>
            {logo}
          </Link>
          <nav className={styles.nav} aria-label={header.navigation}>
            <Link href={header.about.href}>{header.about.label}</Link>
            <button ref={trigger} type="button" aria-expanded={panel} aria-controls="businesses-panel" onClick={() => setPanel((o) => !o)}>
              {header.businesses}
              <span className={styles.chevron} aria-hidden />
            </button>
            <Link href={header.esg.href}>{header.esg.label}</Link>
            <Link href={header.careers.href}>{header.careers.label}</Link>
            {header.more.map((l) => (
              <Link key={l.href} href={l.href}>
                {l.label}
              </Link>
            ))}
            <Link href={header.contactButton.href} className="button">
              {header.contactButton.label}
            </Link>
          </nav>
          <div className={styles.tools}>
          <Search labels={search} index={searchIndex} />
          <ThemeSwitch labels={theme} />
          <button type="button" className={styles.menuButton} onClick={() => sheet.current?.showModal()} aria-haspopup="dialog">
            <span className={styles.burger} aria-hidden />
            <span>{header.menu}</span>
          </button>
          </div>
        </div>
        <div id="businesses-panel" className={styles.panel} hidden={!panel}>
          <div className={`wrap ${styles.panelGrid}`}>
            {menu.map((g) => (
              <div key={g.title}>
                <Link href={g.href} className={styles.thumb} onClick={close} tabIndex={-1} aria-hidden>
                  <Image src={g.picture.src} alt="" fill sizes="16rem" />
                </Link>
                <p className="eyebrow">{g.family}</p>
                <Link href={g.href} className={styles.groupTitle} onClick={close}>
                  {g.title}
                </Link>
                <Columns group={g} onPick={close} />
              </div>
            ))}
          </div>
        </div>
      </header>

      <dialog ref={sheet} className={styles.sheet} aria-label={header.menu}>
        <div className={styles.sheetTop}>{logo}</div>
        <nav className={styles.sheetBody} aria-label={header.navigation}>
          <p className="eyebrow">{header.businesses}</p>
          {menu.map((g) => (
            <details key={g.title} name="business">
              <summary>{g.title}</summary>
              <Link href={g.href} className="more" onClick={close}>
                {g.title}
              </Link>
              <Columns group={g} onPick={close} />
            </details>
          ))}
          <ul className={styles.sheetLinks}>
            {[header.about, header.esg, header.careers, ...header.more, header.contact].map((l) => (
              <li key={l.href}>
                <Link href={l.href} onClick={close}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className={styles.sheetFoot}>
          <button type="button" className="button button-quiet" onClick={close}>
            {header.close}
          </button>
          <Link href={header.contactButton.href} className="button" onClick={close}>
            {header.contactButton.label}
          </Link>
        </div>
      </dialog>
    </>
  );
}
