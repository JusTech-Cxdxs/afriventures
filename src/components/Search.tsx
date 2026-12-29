"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { SiteContent } from "@/content/types";
import type { SearchEntry } from "@/lib/search";
import styles from "./Search.module.css";

// Accents are ignored, so "cote d'ivoire" finds "Côte d'Ivoire".
const plain = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

function find(entries: SearchEntry[], query: string) {
  const words = plain(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return entries
    .map((e) => {
      const title = plain(e.title);
      const all = `${title} ${plain(e.page)} ${plain(e.text)}`;
      return { e, score: words.every((w) => all.includes(w)) ? 1 + words.filter((w) => title.includes(w)).length : 0 };
    })
    .filter((r) => r.score)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map((r) => r.e);
}

export function Search({ labels, index }: { labels: SiteContent["search"]; index: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [entries, setEntries] = useState<SearchEntry[] | null>(null);
  const [query, setQuery] = useState("");
  const results = entries ? find(entries, query) : [];

  const open = () => {
    dialog.current?.showModal();
    if (!entries) fetch(index).then((r) => r.json()).then(setEntries, () => setEntries(null));
  };
  const close = () => dialog.current?.close();

  const latest = useRef(open);
  latest.current = open;
  useEffect(() => {
    const ask = () => latest.current();
    window.addEventListener("open-search", ask);
    return () => window.removeEventListener("open-search", ask);
  }, []);

  return (
    <>
      <button type="button" className={styles.open} onClick={open} aria-label={labels.open} aria-haspopup="dialog">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m20 20-4.7-4.7" />
        </svg>
      </button>
      <dialog ref={dialog} className={styles.dialog} aria-label={labels.title} onClose={() => setQuery("")}>
        <div className={styles.top}>
          <label htmlFor="site-search">{labels.label}</label>
          <button type="button" onClick={close}>
            {labels.close}
          </button>
        </div>
        <input id="site-search" type="search" autoComplete="off" autoFocus value={query} onChange={(e) => setQuery(e.target.value)} />
        <div aria-live="polite">
          {query.trim() && entries ? (
            results.length ? (
              <ul>
                {results.map((r) => (
                  <li key={r.href + r.title}>
                    <Link href={r.href} onClick={close}>
                      <strong>{r.title}</strong>
                      <span>{r.page}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className={styles.note}>{labels.none}</p>
            )
          ) : (
            <p className={styles.note}>{labels.hint}</p>
          )}
        </div>
      </dialog>
    </>
  );
}
