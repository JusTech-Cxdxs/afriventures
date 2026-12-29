"use client";
import { LoadingLeaf } from "./loading/Leaf";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { SiteContent } from "@/content/types";
import type { SearchEntry } from "@/lib/search";
import { Icon } from "./Icon";
import styles from "./Search.module.css";

// Accents and curly quotes are ignored, so "cote d'ivoire" finds "Côte d’Ivoire".
const plain = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").replace(/’/g, "'").toLowerCase();
const groups = ["businesses", "pages", "companies", "news"] as const;

function find(entries: SearchEntry[], words: string[]) {
  return entries
    .map((e) => {
      const title = plain(e.title);
      const all = `${title} ${plain(e.page)} ${plain(e.text)}`;
      return { e, score: words.every((w) => all.includes(w)) ? 1 + words.filter((w) => title.includes(w)).length : 0 };
    })
    .filter((r) => r.score)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.e);
}

/** The text with the searched words in bold. */
function Marked({ text, words }: { text: string; words: string[] }) {
  const flat = plain(text);
  const hits = new Array<boolean>(text.length).fill(false);
  // Removing accents keeps the length of the Latin text used here, so positions match.
  if (flat.length === text.length) for (const w of words) for (let at = flat.indexOf(w); at >= 0; at = flat.indexOf(w, at + w.length)) hits.fill(true, at, at + w.length);
  const parts: { bold: boolean; text: string }[] = [];
  for (let i = 0; i < text.length; i++) {
    if (parts.at(-1)?.bold === hits[i]) parts.at(-1)!.text += text[i];
    else parts.push({ bold: hits[i], text: text[i] });
  }
  return <>{parts.map((p, i) => (p.bold ? <mark key={i}>{p.text}</mark> : p.text))}</>;
}

export function Search({ labels, index }: { labels: SiteContent["search"]; index: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [entries, setEntries] = useState<SearchEntry[] | null>(null);
  const [query, setQuery] = useState("");
  const words = plain(query).split(/\s+/).filter(Boolean);
  const results = entries && words.length ? find(entries, words) : [];

  const load = () => {
    if (!entries) fetch(index).then((r) => r.json()).then(setEntries, () => setEntries(null));
  };
  const open = () => {
    dialog.current?.showModal();
    load();
  };
  const close = () => dialog.current?.close();

  const latest = useRef(open);
  latest.current = open;
  useEffect(() => {
    const ask = () => latest.current();
    window.addEventListener("open-search", ask);
    return () => window.removeEventListener("open-search", ask);
  }, []);

  const businesses = entries?.filter((e) => e.group === "businesses") ?? [];
  const news = entries?.filter((e) => e.group === "news").slice(0, 3) ?? [];
  const chips = (
    <ul className={styles.chips}>
      {labels.popular.map((p) => (
        <li key={p}>
          <button
            type="button"
            onClick={() => {
              setQuery(p);
              input.current?.focus();
            }}
          >
            {p}
          </button>
        </li>
      ))}
    </ul>
  );
  const row = (e: SearchEntry) => (
    <li key={e.href + e.title}>
      <Link href={e.href} onClick={close} className={styles.row}>
        {e.picture ? (
          <span className={styles.thumb}>
            <Image src={e.picture} alt="" fill sizes="6rem" quality={85} />
          </span>
        ) : null}
        <span>
          <strong>
            <Marked text={e.title} words={words} />
          </strong>
          <small>
            <Marked text={e.page} words={words} />
          </small>
        </span>
      </Link>
    </li>
  );

  return (
    <>
      <button type="button" className={styles.open} onClick={open} onPointerEnter={load} aria-label={labels.open} aria-haspopup="dialog">
        <Icon name="search" />
      </button>
      <dialog ref={dialog} className={styles.dialog} aria-label={labels.title} onClose={() => setQuery("")} onClick={(e) => e.target === dialog.current && close()}>
        <div className={styles.box}>
          <div className={styles.top}>
            <span className={styles.field}>
              <Icon name="search" />
              <input ref={input} type="search" autoComplete="off" autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder={labels.label} aria-label={labels.label} />
            </span>
            <button type="button" onClick={close} aria-label={labels.close}>
              <Icon name="close" />
            </button>
          </div>
          <div className={styles.body} aria-live="polite">
            {!words.length ? (
              <>
                <h2>{labels.popularTitle}</h2>
                {chips}
                <h2>{labels.businesses}</h2>
                <ul className={styles.tiles}>
                  {businesses.map((b) => (
                    <li key={b.href}>
                      <Link href={b.href} onClick={close}>
                        <span>{b.picture ? <Image src={b.picture} alt="" fill sizes="12rem" quality={85} /> : null}</span>
                        {b.title}
                      </Link>
                    </li>
                  ))}
                </ul>
                {news.length ? (
                  <>
                    <h2>{labels.latest}</h2>
                    <ul className={styles.list}>{news.map(row)}</ul>
                  </>
                ) : null}
              </>
            ) : results.length ? (
              groups.map((g) => {
                const found = results.filter((r) => r.group === g).slice(0, 5);
                return found.length ? (
                  <section key={g}>
                    <h2>{labels[g]}</h2>
                    <ul className={styles.list}>{found.map(row)}</ul>
                  </section>
                ) : null;
              })
            ) : entries ? (
              <>
                <p>{labels.none.replace("{query}", query.trim())}</p>
                {chips}
                <Link href={labels.contact.href} onClick={close} className="more">
                  {labels.contact.label}
                </Link>
              </>
            ) : (
              <LoadingLeaf />
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
