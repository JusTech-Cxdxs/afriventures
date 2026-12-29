"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon, type IconName } from "@/components/Icon";
import { ThemeSwitch } from "@/components/ThemeSwitch";
import type { SiteContent } from "@/content/types";

export type Group = { title: string; links: { href: string; label: string; icon: IconName; count?: number }[] };
type Props = { groups: Group[]; name: string; theme: SiteContent["theme"]; leave: () => void; children: React.ReactNode };

/** The side menu of the admin; on phones, a bar with the menu behind a button. */
export function Frame({ groups, name, theme, leave, children }: Props) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  const here = (href: string) => (href === "/admin" ? path === href : path === href || path.startsWith(`${href}/`));
  const logo = (
    <Link href="/admin" className="logo" aria-label="Dashboard">
      <Image src="/brand/logo.png" alt="Afri Ventures" width={186} height={44} className="onLight" />
      <Image src="/brand/logo-on-dark.png" alt="Afri Ventures" width={186} height={44} className="onDark" />
    </Link>
  );
  return (
    <div className="shell" data-open={open || undefined}>
      <header className="bar-top">
        {logo}
        <button type="button" className="icon-button" aria-label={open ? "Close the menu" : "Open the menu"} aria-expanded={open} aria-controls="admin-menu" onClick={() => setOpen((o) => !o)}>
          <Icon name={open ? "close" : "menu"} />
        </button>
      </header>
      <div className="side" id="admin-menu">
        <div className="side-logo">{logo}</div>
        <nav aria-label="Admin">
          {groups.map((g) => (
            <div key={g.title} className="group-links">
              <p>{g.title}</p>
              {g.links.map((l) => (
                <Link key={l.href} href={l.href} aria-current={here(l.href) ? "page" : undefined}>
                  <Icon name={l.icon} size={20} />
                  <span>{l.label}</span>
                  {l.count ? <b>{l.count}</b> : null}
                </Link>
              ))}
            </div>
          ))}
        </nav>
        <div className="me">
          <p>
            <span>{name}</span>
            <ThemeSwitch labels={theme} />
          </p>
          <Link href="/admin/account" aria-current={here("/admin/account") ? "page" : undefined}>
            <Icon name="user" size={20} />
            <span>My account</span>
          </Link>
          <a href="/" target="_blank" rel="noopener">
            <Icon name="external" size={20} />
            <span>View website</span>
          </a>
          <form action={leave}>
            <button type="submit">
              <Icon name="signout" size={20} />
              <span>Sign out</span>
            </button>
          </form>
        </div>
      </div>
      <main className="page">{children}</main>
    </div>
  );
}
