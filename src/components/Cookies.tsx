"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { SiteContent } from "@/content/types";
import styles from "./Cookies.module.css";

const REOPEN = "cookie-settings";

/** Asks once, with equal buttons. Nothing optional is stored unless the visitor accepts. */
export function CookieNotice({ cookies }: { cookies: SiteContent["cookies"] }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(!localStorage.getItem("consent"));
    const reopen = () => setOpen(true);
    window.addEventListener(REOPEN, reopen);
    return () => window.removeEventListener(REOPEN, reopen);
  }, []);

  const choose = (choice: "accepted" | "rejected") => {
    localStorage.setItem("consent", choice);
    setOpen(false);
  };

  // Tells the page how much of the screen's foot the notice covers, so nothing hides behind it.
  const box = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const size = new ResizeObserver(() => document.documentElement.style.setProperty("--cookie-space", `${window.innerHeight - el.getBoundingClientRect().top}px`));
    size.observe(el);
    return () => {
      size.disconnect();
      document.documentElement.style.removeProperty("--cookie-space");
    };
  }, [open]);

  if (!open) return null;
  return (
    <section ref={box} className={styles.notice} aria-label={cookies.title}>
      <h2>{cookies.title}</h2>
      <p>
        {cookies.text} <Link href={cookies.more.href}>{cookies.more.label}</Link>
      </p>
      <div>
        <button type="button" onClick={() => choose("accepted")}>
          {cookies.accept}
        </button>
        <button type="button" onClick={() => choose("rejected")}>
          {cookies.reject}
        </button>
      </div>
    </section>
  );
}

export function CookieSettings({ label }: { label: string }) {
  return (
    <button type="button" className={styles.settings} onClick={() => window.dispatchEvent(new Event(REOPEN))}>
      {label}
    </button>
  );
}
