"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { MenuGroup, Picture, SiteContent } from "@/content/types";
import styles from "./Header.module.css";
import { Icon, type IconName } from "./Icon";
import { LanguagePicker } from "./LanguagePicker";
import { Search } from "./Search";
import { ThemeChoice, ThemeSwitch } from "./ThemeSwitch";

type Props = {
  header: SiteContent["header"];
  menu: MenuGroup[];
  /** The picture for a menu link, by its address */
  pictures: Record<string, Picture>;
  search: SiteContent["search"];
  searchIndex: string;
  theme: SiteContent["theme"];
  language: SiteContent["language"];
  company: SiteContent["company"];
};

export function Header({ header, menu, pictures, search, searchIndex, theme, language, company }: Props) {
  const [panel, setPanel] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  // The wide menu: the business under the pointer, and the picture it or one of its links shows.
  const [group, setGroup] = useState(0);
  const [shown, setShown] = useState<Picture>(menu[0].picture);
  const drawer = useRef<HTMLDialogElement>(null);
  const bar = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const [businesses, setBusinesses] = useState(false);
  const leaving = useRef(0);
  // English pages are served without their prefix, so it is taken off before comparing.
  const path = usePathname().replace(/^\/en(?=\/|$)/, "") || "/";

  const close = () => {
    setPanel(false);
    drawer.current?.close();
  };

  useEffect(close, [path]);

  useEffect(() => {
    const look = () => setScrolled(window.scrollY > 24);
    look();
    window.addEventListener("scroll", look, { passive: true });
    return () => window.removeEventListener("scroll", look);
  }, []);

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

  const pick = (i: number, picture = menu[i].picture) => {
    setGroup(i);
    setShown(picture);
  };
  const open = () => {
    clearTimeout(leaving.current);
    if (!panel) pick(Math.max(0, menu.findIndex((g) => g.href === path)));
    setPanel(true);
  };

  const here = (href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`));
  const mark = (href: string) => (here(href) ? ("page" as const) : undefined);
  const inBusinesses = menu.some((g) => here(g.href));
  const icon = (href: string): IconName =>
    href === "/" ? "home" : href.startsWith("/about") ? "about" : href.startsWith("/esg") ? "esg" : href.startsWith("/news") ? "news" : href.startsWith("/careers") ? "careers" : "contact";
  const openMenu = () => {
    setBusinesses(inBusinesses);
    drawer.current?.showModal();
    // Focus starts on the panel itself, so no ring is drawn around the logo.
    sheet.current?.focus();
  };
  const first = [header.start, header.about];
  const after = [header.esg, ...header.more, header.careers];

  const logo = (
    <>
      <Image src="/brand/logo.png" alt="" width={186} height={50} className={`${styles.logo} ${styles.onLight}`} loading="eager" quality={90} />
      <Image src="/brand/logo-on-dark.png" alt="" width={186} height={50} className={`${styles.logo} ${styles.onDark}`} loading="eager" quality={90} />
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
            {first.map((l) => (
              <Link key={l.href} href={l.href} aria-current={mark(l.href)}>
                {l.label}
              </Link>
            ))}
            <button
              ref={trigger}
              type="button"
              aria-expanded={panel}
              aria-controls="businesses-panel"
              data-current={inBusinesses || undefined}
              onClick={() => (panel ? setPanel(false) : open())}
              onPointerEnter={(e) => e.pointerType === "mouse" && open()}
              onPointerLeave={(e) => {
                if (e.pointerType === "mouse") leaving.current = window.setTimeout(() => setPanel(false), 250);
              }}
            >
              {header.businesses}
              <span className={styles.chevron} aria-hidden />
            </button>
            {after.map((l) => (
              <Link key={l.href} href={l.href} aria-current={mark(l.href)}>
                {l.label}
              </Link>
            ))}
          </nav>
          <div className={styles.tools}>
            <Search labels={search} index={searchIndex} />
            <LanguagePicker labels={language} />
            <span className={styles.wide}>
              <ThemeSwitch labels={theme} />
            </span>
            <Link href={header.contactButton.href} className={`button ${styles.cta}`}>
              {header.contactButton.label}
            </Link>
            <button type="button" className={styles.burger} onClick={openMenu} aria-label={header.menu} aria-haspopup="dialog">
              <svg viewBox="0 0 24 24" aria-hidden>
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>
          </div>
        </div>

        <div
          id="businesses-panel"
          className={styles.panel}
          hidden={!panel}
          onPointerEnter={() => clearTimeout(leaving.current)}
          onPointerLeave={(e) => {
            if (e.pointerType === "mouse") leaving.current = window.setTimeout(() => setPanel(false), 250);
          }}
        >
          <div className={`wrap ${styles.mega}`}>
            <ul className={styles.groups}>
              {menu.map((g, i) => (
                <li key={g.href}>
                  <Link href={g.href} onClick={close} onPointerEnter={() => pick(i)} onFocus={() => pick(i)} data-on={i === group || undefined} aria-current={mark(g.href)}>
                    <span className={styles.thumb}>
                      <Image src={g.picture.src} alt="" fill sizes="10rem" quality={85} />
                    </span>
                    <span>
                      <strong>{g.title}</strong>
                      <small>{g.family}</small>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <div key={group} className={styles.links}>
              {menu[group].sections.map((s) => (
                <div key={s.title ?? group}>
                  {s.title ? <p>{s.title}</p> : null}
                  <ul>
                    {s.links.map((l) => (
                      <li key={l.href}>
                        <Link href={l.href} onClick={close} onPointerEnter={() => setShown(pictures[l.href] ?? menu[group].picture)} onFocus={() => setShown(pictures[l.href] ?? menu[group].picture)}>
                          {l.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <Link href={menu[group].href} className={styles.feature} onClick={close} tabIndex={-1} aria-hidden>
              <Image key={shown.src} src={shown.src} alt="" fill sizes="50rem" quality={85} style={{ objectPosition: shown.focus }} />
              <span>{menu[group].title}</span>
            </Link>
          </div>
        </div>
      </header>

      <dialog ref={drawer} className={styles.drawer} aria-label={header.menu} onClick={(e) => e.target === drawer.current && close()}>
        <div className={styles.sheet} ref={sheet} tabIndex={-1}>
          <div className={styles.drawerTop}>
            <Link href="/" onClick={close} aria-label={header.home} className={styles.home}>
              {logo}
            </Link>
            <button type="button" onClick={close} aria-label={header.close}>
              <Icon name="close" />
            </button>
          </div>
          <div className={styles.drawerBody}>
            <nav aria-label={header.navigation}>
              {first.map((l) => (
              <Link key={l.href} href={l.href} onClick={close} aria-current={mark(l.href)}>
                <Icon name={icon(l.href)} />
                {l.label}
              </Link>
              ))}
              <button type="button" aria-expanded={businesses} aria-controls="menu-businesses" data-current={inBusinesses || undefined} onClick={() => setBusinesses((b) => !b)}>
                <Icon name="businesses" />
                {header.businesses}
                <span className={styles.turn}>
                  <Icon name="chevron" size={20} />
                </span>
              </button>
              <div id="menu-businesses" className={styles.fold} data-open={businesses || undefined} inert={!businesses}>
                <ul>
                  {menu.map((g) => (
                    <li key={g.href}>
                      <Link href={g.href} onClick={close} aria-current={mark(g.href)}>
                        <span className={styles.thumb}>
                          <Image src={g.picture.src} alt="" fill sizes="10rem" quality={85} />
                        </span>
                        {g.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              {[...after, header.contact].map((l) => (
              <Link key={l.href} href={l.href} onClick={close} aria-current={mark(l.href)}>
                <Icon name={icon(l.href)} />
                {l.label}
              </Link>
              ))}
            </nav>
            <address className={styles.reach}>
              <a href={`mailto:${company.email}`}>
                <Icon name="contact" size={18} />
                {company.email}
              </a>
              {company.phone ? (
                <a href={`tel:${company.phone.replace(/[^+\d]/g, "")}`}>
                  <Icon name="phone" size={18} />
                  {company.phone}
                </a>
              ) : null}
              {company.address ? (
                <p>
                  <Icon name="pin" size={18} />
                  {company.address}
                </p>
              ) : null}
            </address>
          </div>
          {/* One tidy block: the colour choice, then language and contact side by side. */}
          <div className={styles.drawerFoot}>
            <ThemeChoice labels={theme} />
            <div>
              <LanguagePicker labels={language} inMenu />
              <Link href={header.contactButton.href} className="button" onClick={close}>
                {header.contactButton.label}
              </Link>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
