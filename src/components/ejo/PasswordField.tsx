"use client";
import { useId, useState, type KeyboardEvent } from "react";
import styles from "./ejo.module.css";

/** Password input with a show / hide button (the eye) and a Caps Lock warning. */
export function PasswordField({ name = "password", label, autoComplete, minLength, autoFocus }: { name?: string; label: string; autoComplete: "current-password" | "new-password" | "off"; minLength?: number; autoFocus?: boolean }) {
  const [shown, setShown] = useState(false);
  const [caps, setCaps] = useState(false);
  const id = useId();
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => setCaps(e.getModifierState?.("CapsLock") ?? false);
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <div className={styles.password}>
        <input id={id} name={name} type={shown ? "text" : "password"} required minLength={minLength} maxLength={128} autoComplete={autoComplete} autoFocus={autoFocus} spellCheck={false} autoCapitalize="off" placeholder="••••••••" onKeyDown={onKey} onKeyUp={onKey} onBlur={() => setCaps(false)} />
        <button type="button" onClick={() => setShown((s) => !s)} aria-label={shown ? "Hide password" : "Show password"} aria-pressed={shown} aria-controls={id} title={shown ? "Hide password" : "Show password"} className={styles.eye}>
          {shown ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" /><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" /><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" /><path d="M1 1l22 22" /></svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
          )}
        </button>
      </div>
      {caps ? <p className={styles.caps} role="status">⇪ Caps Lock is on</p> : null}
    </div>
  );
}
