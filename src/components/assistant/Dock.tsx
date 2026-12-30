"use client";
import { type ReactNode, useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import styles from "./Dock.module.css";

const KEY = "assistant-tucked";
const PHONE = "(max-width: 47.99rem)";

/**
 * The assistant's one place: the lower right corner. A small button on its upper edge puts it away,
 * leaving a slim tab at the edge that brings it back; the choice is remembered on this device.
 * On a phone it waits until the opening's buttons have been passed, and always until the cookie
 * notice has been answered.
 */
export function Dock({ label, hide, show, onOpen, tuckedOnPhones, staff, children }: { label: string; hide: string; show: string; onOpen: () => void; tuckedOnPhones?: boolean; staff?: boolean; children: ReactNode }) {
  const [tucked, setTucked] = useState<boolean | null>(null);
  const [waits, setWaits] = useState(!staff);

  useEffect(() => {
    let kept: string | null = null;
    try {
      kept = localStorage.getItem(KEY + (staff ? "-staff" : ""));
    } catch {}
    setTucked(kept === null ? Boolean(tuckedOnPhones && matchMedia(PHONE).matches) : kept === "1");
  }, [staff, tuckedOnPhones]);

  useEffect(() => {
    if (staff) return;
    const look = () => {
      const notice = document.querySelector("[data-cookie-notice]");
      const buttons = matchMedia(PHONE).matches ? document.querySelector("main [data-opening]") : null;
      setWaits(Boolean(notice) || Boolean(buttons && buttons.getBoundingClientRect().bottom > innerHeight / 2));
    };
    look();
    // The notice and a new page arrive without a scroll, so it looks again now and then.
    const timer = setInterval(look, 500);
    addEventListener("scroll", look, { passive: true });
    addEventListener("resize", look);
    return () => {
      clearInterval(timer);
      removeEventListener("scroll", look);
      removeEventListener("resize", look);
    };
  }, [staff]);

  const put = (value: boolean) => {
    setTucked(value);
    try {
      localStorage.setItem(KEY + (staff ? "-staff" : ""), value ? "1" : "0");
    } catch {}
  };

  if (tucked === null || waits) return null;
  if (tucked)
    return (
      <button type="button" className={`${styles.tab} ${staff ? styles.staff : ""}`} onClick={() => put(false)} aria-label={show} title={show} data-assistant-tab>
        <Icon name="chat" size={16} />
      </button>
    );
  return (
    <div className={`${styles.dock} ${staff ? styles.staff : ""}`} data-assistant-dock>
      <button type="button" className={styles.launcher} onClick={onOpen} aria-label={label} title={label} data-assistant>
        {children}
      </button>
      <button type="button" className={styles.hide} onClick={() => put(true)} aria-label={hide} title={hide}>
        <span aria-hidden>
          <Icon name="close" size={12} />
        </span>
      </button>
    </div>
  );
}
