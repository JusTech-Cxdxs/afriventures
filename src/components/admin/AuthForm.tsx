"use client";
import { startTransition, useActionState } from "react";
import type { Result } from "./ActionForm";

/** The form of the sign-in pages: full-width button with its small turning circle. */
export function AuthForm({ action, submit, busyLabel, children }: { action: (before: Result, data: FormData) => Promise<Result>; submit: string; busyLabel: string; children: React.ReactNode }) {
  const [result, send, busy] = useActionState(action, null);
  return (
    <form
      action={send}
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => send(data));
      }}
      className="auth"
    >
      {children}
      {result?.error ? <p className="note bad" role="alert">{result.error}</p> : null}
      {result?.ok ? <p className="note" role="status">{result.ok}</p> : null}
      <button type="submit" className="button wide" disabled={busy}>
        {busy ? <span className="spin" aria-hidden /> : null}
        {busy ? busyLabel : submit}
      </button>
    </form>
  );
}
