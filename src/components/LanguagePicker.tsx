"use client";
import { useEffect, useRef, useState } from "react";
import type { SiteContent } from "@/content/types";
import { currentLanguage, languages, loadTranslator, setLanguage } from "@/lib/translate";
import styles from "./LanguagePicker.module.css";
import { SettingRow } from "./SettingRow";

/** The language button. Nothing is loaded from Google until a visitor chooses another language. */
export function LanguagePicker({ labels, inMenu }: { labels: SiteContent["language"]; inMenu?: boolean }) {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("en");
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const chosen = currentLanguage();
    setCode(chosen);
    // Only one of the two buttons on the page loads the translator.
    if (chosen !== "en" && !inMenu) loadTranslator(chosen);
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

  // In the phone menu it is a settings row: the name on the left, the present language on the right.
  if (inMenu)
    return (
      <SettingRow label={labels.label} value={languages[code]} translate={false}>
        {Object.entries(languages).map(([c, name]) => (
          <li key={c}>
            <button type="button" lang={c} aria-pressed={c === code} onClick={() => setLanguage(c)}>
              {name}
            </button>
          </li>
        ))}
        <li>
          <p>{labels.note}</p>
        </li>
      </SettingRow>
    );

  return (
    <div ref={box} className={`${styles.box} notranslate`} translate="no">
      <button type="button" className={styles.open} aria-label={`${labels.label}: ${languages[code]}`} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18" />
        </svg>
        <span>{code.slice(0, 2)}</span>
      </button>
      {open ? (
        <ul className={styles.menu} aria-label={labels.label}>
          {Object.entries(languages).map(([c, name]) => (
            <li key={c}>
              <button type="button" lang={c} aria-pressed={c === code} onClick={() => setLanguage(c)}>
                {name}
              </button>
            </li>
          ))}
          <li className={styles.note}>{labels.note}</li>
        </ul>
      ) : null}
      <div id="translator" hidden />
    </div>
  );
}
