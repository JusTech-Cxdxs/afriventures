"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { PoweredByEjo } from "@/components/ejo/PoweredByEjo";
import { Icon, type IconName } from "@/components/Icon";
import type { PlatformInfo } from "@/lib/platform";
import styles from "./AdminShell.module.css";
import { AdminSearch, openSearch } from "./AdminSearch";
import { Bell } from "./Bell";
import { ThemeToggle } from "./ThemeToggle";
import { Wordmark } from "./Wordmark";

export type Group = { title: string; links: { href: string; label: string; icon: IconName; count?: number }[] };
type Props = { groups: Group[]; user: { name: string; email: string; role: string }; platform: PlatformInfo; enquiries: number; leave: () => Promise<void>; children: React.ReactNode };

/** The frame of the platform's dashboard. */
export function AdminShell({ groups, user, platform, enquiries, leave, children }: Props) {
  const path = usePathname();
  const [drawer, setDrawer] = useState(false);
  const [menu, setMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const main = useRef<HTMLElement>(null);
  useEffect(() => {
    setDrawer(false);
    setMenu(false);
    main.current?.scrollTo(0, 0);
  }, [path]);
  useEffect(() => {
    const close = (e: MouseEvent) => menuRef.current && !menuRef.current.contains(e.target as Node) && setMenu(false);
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDrawer(false);
        setMenu(false);
      }
    };
    document.addEventListener("click", close);
    window.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("click", close);
      window.removeEventListener("keydown", esc);
    };
  }, []);
  const initials = user.name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  // The longest matching link wins.
  const matches = (href: string) => (href === "/admin" ? path === "/admin" : path === href || path.startsWith(`${href}/`));
  const best = groups.flatMap((g) => g.links.map((l) => l.href)).filter(matches).sort((a, b) => b.length - a.length)[0];

  const sidebar = (onPick?: () => void) => (
    <div className={styles.sidebar}>
      <div className={styles.brandRow}>
        <Link href="/admin" onClick={onPick} aria-label="Dashboard">
          <Wordmark />
        </Link>
      </div>
      <div className={styles.scroll}>
        <nav aria-label="Dashboard" className={styles.nav}>
          {groups.map((g) => (
            <div key={g.title}>
              <p className={styles.groupName}>{g.title}</p>
              <ul>
                {g.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} onClick={onPick} aria-current={l.href === best ? "page" : undefined}>
                      <Icon name={l.icon} size={18} />
                      {l.label}
                      {l.count ? <span className={styles.badge}>{l.count}</span> : null}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className={styles.mine}>
        <strong>{user.name}</strong>
        <div>
          <Link href="/admin/account" onClick={onPick}>My account</Link>
          <a href="/" target="_blank" rel="noopener">View website</a>
          <form action={leave}>
            <button type="submit">Sign out</button>
          </form>
        </div>
      </div>
      <div className={styles.credit}>
        <PoweredByEjo info={platform} />
      </div>
    </div>
  );

  return (
    <div className={styles.shell}>
      <aside className={styles.aside}>{sidebar()}</aside>

      {drawer ? (
        <div className={styles.drawer} role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" className={styles.veil} aria-label="Close menu" onClick={() => setDrawer(false)} />
          <div className={styles.sheet}>{sidebar(() => setDrawer(false))}</div>
        </div>
      ) : null}

      <div className={styles.column}>
        <header className={styles.header}>
          <button type="button" className={`round ${styles.menuButton}`} aria-label="Open menu" onClick={() => setDrawer(true)}>
            <Icon name="menu" size={22} />
          </button>
          <div className={styles.phoneLogo}>
            <Wordmark />
          </div>
          <button type="button" onClick={openSearch} className={styles.searchBox}>
            <Icon name="search" size={17} />
            Search enquiries, news, pages, people…
            <kbd>Ctrl K</kbd>
          </button>
          <button type="button" onClick={openSearch} className={`round ${styles.searchIcon}`} aria-label="Search">
            <Icon name="search" size={18} />
          </button>
          <div className={styles.tools}>
            <a href="/" target="_blank" rel="noopener" className={styles.view}>View website</a>
            <Bell />
            <ThemeToggle />
            <div ref={menuRef} className={styles.account}>
              <button type="button" onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-label="Account" className={styles.circle}>
                {initials}
              </button>
              {menu ? (
                <div className={styles.menu}>
                  <div className={styles.who}>
                    <p>{user.name}</p>
                    <p>{user.email}</p>
                    <p>{user.role}</p>
                  </div>
                  <Link href="/admin/account">Your account</Link>
                  <a href="/" target="_blank" rel="noopener" className={styles.phoneOnly}>View website</a>
                  <form action={leave}>
                    <button type="submit">Sign out</button>
                  </form>
                </div>
              ) : null}
            </div>
          </div>
        </header>

        <main className={styles.main} ref={main}>
          <div className={styles.page}>{children}</div>
          <footer className={styles.footer}>
            <PoweredByEjo info={platform} />
          </footer>
        </main>

        {/* App-style tab bar on phones */}
        <nav aria-label="Quick" className={styles.tabs}>
          {[
            { href: "/admin", label: "Overview", icon: "home" as IconName, badge: 0 },
            { href: "/admin/enquiries", label: "Enquiries", icon: "inbox" as IconName, badge: enquiries },
          ].map((t) => (
            <Link key={t.href} href={t.href} aria-current={(t.href === "/admin" ? path === "/admin" : path.startsWith(t.href)) ? "page" : undefined}>
              <Icon name={t.icon} size={22} />
              {t.label}
              {t.badge ? <span className={styles.tabBadge}>{t.badge}</span> : null}
            </Link>
          ))}
          <button type="button" onClick={openSearch}>
            <Icon name="search" size={22} />
            Search
          </button>
          <button type="button" onClick={() => setDrawer(true)}>
            <Icon name="menu" size={22} />
            Menu
          </button>
        </nav>
      </div>

      <AdminSearch />
    </div>
  );
}
