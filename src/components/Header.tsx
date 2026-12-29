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
  search: SiteContent["search"];
  searchIndex: string;
  theme: SiteContent["theme"];
};

export function Header({ header, menu, search, searchIndex, theme }: Props) {
  const [panel, setPanel] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  // The phone's full-screen menu shows everything, or the businesses alone.
  const [view, setView] = useState<"all" | "businesses">("all");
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
    const look = () => setScrolled(window.scrollY > 24);
    look();
    window.addEventListener("scroll", look, { passive: true });
    return () => window.removeEventListener("scroll", look);
  }, []);

  const openSheet = (what: "all" | "businesses") => {
    setView(what);
    sheet.current?.showModal();
  };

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
      <header className={styles.header} ref={bar} data-solid={scrolled || panel || undefined}>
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
          </div>
        </div>
        <div id="businesses-panel" className={styles.panel} hidden={!panel}>
          <div className={`wrap ${styles.panelGrid}`}>
            {menu.map((g) => (
              <div key={g.title}>
                <Link href={g.href} className={styles.thumb} onClick={close} tabIndex={-1} aria-hidden>
                  <Image src={g.picture.src} alt="" fill sizes="30rem" quality={85} />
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

      <nav className={styles.dock} aria-label={header.navigation}>
        <button type="button" onClick={() => openSheet("all")} aria-haspopup="dialog">
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d="M4 7h16M4 12h16M4 17h10" />
          </svg>
          {header.menu}
        </button>
        <button type="button" onClick={() => openSheet("businesses")} aria-haspopup="dialog">
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />
          </svg>
          {header.dock.businesses}
        </button>
        <button type="button" onClick={() => window.dispatchEvent(new Event("open-search"))} aria-haspopup="dialog">
          <svg viewBox="0 0 24 24" aria-hidden>
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="m20 20-4.7-4.7" />
          </svg>
          {search.open}
        </button>
        <Link href={header.contact.href}>
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d="M3 6h18v12H3zM3 7l9 7 9-7" />
          </svg>
          {header.contact.label}
        </Link>
      </nav>

      <dialog ref={sheet} className={styles.sheet} aria-label={header.menu} data-view={view}>
        <div className={styles.sheetTop}>
          {logo}
          <button type="button" onClick={close} aria-label={header.close}>
            ✕
          </button>
        </div>
        <nav className={styles.sheetBody} aria-label={header.navigation}>
          <p className="eyebrow">{header.businesses}</p>
          {menu.map((g) => (
            <details key={g.title} name="business">
              <summary>
                <span className={styles.shot}>
                  <Image src={g.picture.src} alt="" fill sizes="180vw" quality={85} />
                </span>
                <span className={styles.shotName}>{g.title}</span>
              </summary>
              <Link href={g.href} className="more" onClick={close}>
                {g.title}
              </Link>
              <Columns group={g} onPick={close} />
            </details>
          ))}
          {view === "all" ? (
            <ul className={styles.sheetLinks}>
              {[header.about, header.esg, header.careers, ...header.more, header.contact].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} onClick={close}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
        </nav>
      </dialog>
    </>
  );
}
