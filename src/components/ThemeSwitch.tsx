"use client";
import { useEffect, useRef, useState } from "react";
import type { SiteContent } from "@/content/types";
import { applyTheme } from "@/lib/theme";
import styles from "./ThemeSwitch.module.css";

const choices = ["light", "dark", "system"] as const;
type Choice = (typeof choices)[number];

/** Light, dark or the same as the device. Light until the visitor chooses. */
export function ThemeSwitch({ labels }: { labels: SiteContent["theme"] }) {
  const [open, setOpen] = useState(false);
  const [choice, setChoice] = useState<Choice>("light");
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setChoice((localStorage.getItem("theme") as Choice | null) ?? "light");
    const device = window.matchMedia("(prefers-color-scheme: dark)");
    device.addEventListener("change", applyTheme);
    return () => device.removeEventListener("change", applyTheme);
  }, []);

  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", away);
    document.addEventListener("pointerdown", away);
    return () => {
      document.removeEventListener("keydown", away);
      document.removeEventListener("pointerdown", away);
    };
  }, [open]);

  const pick = (c: Choice) => {
    localStorage.setItem("theme", c);
    setChoice(c);
    setOpen(false);
    applyTheme();
  };

  return (
    <div className={styles.box} ref={box}>
      <button type="button" className={styles.open} aria-label={labels.label} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <svg className={styles.sun} viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2.5M12 19.500V22M2 12h2.500M19.500 12H22M4.900 4.900l1.8 1.8M17.300 17.300l1.8 1.8M4.900 19.100l1.8-1.8M17.300 6.700l1.8-1.8" />
        </svg>
        <svg className={styles.moon} viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden>
          <path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500Z" />
        </svg>
      </button>
      {open ? (
        <ul className={styles.menu}>
          {choices.map((c) => (
            <li key={c}>
              <button type="button" aria-pressed={choice === c} onClick={() => pick(c)}>
                {labels[c]}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/** The same choice laid out as three buttons, for the phone menu. */
export function ThemeChoice({ labels }: { labels: SiteContent["theme"] }) {
  const [choice, setChoice] = useState<Choice>("light");
  useEffect(() => setChoice((localStorage.getItem("theme") as Choice | null) ?? "light"), []);
  return (
    <div className={styles.choice} role="group" aria-label={labels.label}>
      {choices.map((c) => (
        <button
          key={c}
          type="button"
          aria-pressed={choice === c}
          onClick={() => {
            localStorage.setItem("theme", c);
            setChoice(c);
            applyTheme();
          }}
        >
          {c === "system" ? labels.device : labels[c]}
        </button>
      ))}
    </div>
  );
}
