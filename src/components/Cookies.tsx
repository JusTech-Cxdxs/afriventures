"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { SiteContent } from "@/content/types";
import { Icon } from "./Icon";
import styles from "./Cookies.module.css";

const REOPEN = "cookie-settings";
type Choice = "accepted" | "rejected";

/** Asks once, with equal buttons. Nothing optional is stored unless the visitor accepts. */
export function CookieNotice({ cookies }: { cookies: SiteContent["cookies"] }) {
  const [asking, setAsking] = useState(false);
  const [choice, setChoice] = useState<Choice | null>(null);
  const [stats, setStats] = useState(false);
  const panel = useRef<HTMLDialogElement>(null);
  const box = useRef<HTMLElement>(null);

  const read = () => localStorage.getItem("consent") as Choice | null;

  const openPanel = () => {
    const now = read();
    setChoice(now);
    setStats(now === "accepted");
    panel.current!.showModal();
  };

  useEffect(() => {
    setAsking(!read());
    window.addEventListener(REOPEN, openPanel);
    return () => window.removeEventListener(REOPEN, openPanel);
  }, []);

  const choose = (next: Choice) => {
    localStorage.setItem("consent", next);
    setAsking(false);
    panel.current!.close();
  };

  // Tells the page how much of the screen's foot the notice covers, so nothing hides behind it.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const size = new ResizeObserver(() => document.documentElement.style.setProperty("--cookie-space", `${window.innerHeight - el.getBoundingClientRect().top}px`));
    size.observe(el);
    return () => {
      size.disconnect();
      document.documentElement.style.removeProperty("--cookie-space");
    };
  }, [asking]);

  return (
    <>
      {asking ? (
        <section ref={box} className={styles.notice} aria-label={cookies.title} data-cookie-notice>
          <h2>{cookies.title}</h2>
          <p>
            {cookies.text} <Link href={cookies.more.href}>{cookies.more.label}</Link>
          </p>
          <div>
            <button type="button" className={styles.plain} onClick={openPanel} aria-haspopup="dialog">
              {cookies.customise}
            </button>
            <button type="button" onClick={() => choose("rejected")}>
              {cookies.reject}
            </button>
            <button type="button" onClick={() => choose("accepted")}>
              {cookies.accept}
            </button>
          </div>
        </section>
      ) : null}

      <dialog ref={panel} className={styles.panel} aria-labelledby="cookie-title" onClick={(e) => e.target === panel.current && panel.current.close()}>
        <div className={styles.inside}>
          <header>
            <span className={styles.shield}>
              <Icon name="shield" />
            </span>
            <h2 id="cookie-title">{cookies.panelTitle}</h2>
            <button type="button" className={styles.close} onClick={() => panel.current!.close()} aria-label={cookies.close}>
              <Icon name="close" />
            </button>
          </header>
          <p>{cookies.intro}</p>
          <p className={styles.current} data-choice={choice ?? "none"} role="status">
            {cookies.current[choice ?? "none"]}
          </p>
          <ul>
            <li>
              <div>
                <div>
                  <strong>{cookies.essential.title}</strong>
                  <span>{cookies.essential.text}</span>
                </div>
                <em>{cookies.essential.state}</em>
              </div>
            </li>
            <li>
              <label>
                <span>
                  <strong>{cookies.stats.title}</strong>
                  <span>{cookies.stats.text}</span>
                </span>
                <input type="checkbox" role="switch" checked={stats} onChange={(e) => setStats(e.target.checked)} />
              </label>
            </li>
          </ul>
          <p>
            <Link href={cookies.more.href} onClick={() => panel.current!.close()}>
              {cookies.more.label}
            </Link>
          </p>
          <div className={styles.actions}>
            <button type="button" onClick={() => choose("rejected")}>
              {cookies.decline}
            </button>
            <button type="button" onClick={() => choose(stats ? "accepted" : "rejected")}>
              {cookies.save}
            </button>
            <button type="button" onClick={() => choose("accepted")}>
              {cookies.accept}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}

export function CookieSettings({ label }: { label: string }) {
  return (
    <button type="button" className={styles.settings} onClick={() => window.dispatchEvent(new Event(REOPEN))} aria-haspopup="dialog">
      {label}
    </button>
  );
}
