"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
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

  if (!open) return null;
  return (
    <section className={styles.notice} aria-label={cookies.title}>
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
