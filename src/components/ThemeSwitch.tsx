"use client";
import { useEffect, useRef, useState } from "react";
import type { SiteContent } from "@/content/types";
import { applyTheme } from "@/lib/theme";
import { Icon, type IconName } from "./Icon";
import { SettingRow } from "./SettingRow";
import styles from "./ThemeSwitch.module.css";

const choices = ["light", "dark", "system"] as const;
type Choice = (typeof choices)[number];
const icons: Record<Choice, IconName> = { light: "sun", dark: "moon", system: "screen" };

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
        <span className={styles.sun}>
          <Icon name="sun" />
        </span>
        <span className={styles.moon}>
          <Icon name="moon" />
        </span>
      </button>
      {open ? (
        <ul className={styles.menu}>
          {choices.map((c) => (
            <li key={c}>
              <button type="button" aria-pressed={choice === c} onClick={() => pick(c)}>
                <Icon name={icons[c]} size={20} />
                {labels[c]}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/** The same choice as a settings row, for the phone menu. */
export function ThemeChoice({ labels }: { labels: SiteContent["theme"] }) {
  const [choice, setChoice] = useState<Choice>("light");
  useEffect(() => setChoice((localStorage.getItem("theme") as Choice | null) ?? "light"), []);
  return (
    <SettingRow label={labels.appearance} value={choice === "system" ? labels.device : labels[choice]}>
      {choices.map((c) => (
        <li key={c}>
          <button
            type="button"
            aria-pressed={choice === c}
            onClick={() => {
              localStorage.setItem("theme", c);
              setChoice(c);
              applyTheme();
            }}
          >
            <Icon name={icons[c]} size={20} />
            {labels[c]}
          </button>
        </li>
      ))}
    </SettingRow>
  );
}
