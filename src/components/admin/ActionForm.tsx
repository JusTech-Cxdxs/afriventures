"use client";
import { startTransition, useActionState } from "react";

export type Result = { ok?: string; error?: string } | null;

/** A form that shows what happened, and cannot be sent twice. */
export function ActionForm({ action, submit, children, className = "card" }: { action: (before: Result, data: FormData) => Promise<Result>; submit: string; children: React.ReactNode; className?: string }) {
  const [result, send, busy] = useActionState(action, null);
  return (
    // Sent by hand, so that React does not blank what was typed. `action` covers a press before the page is ready.
    <form
      action={send}
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => send(data));
      }}
      className={className}
    >
      {children}
      {result?.error ? <p className="note bad" role="alert">{result.error}</p> : null}
      {result?.ok ? <p className="note" role="status">{result.ok}</p> : null}
      <div className="actions">
        <button type="submit" className="button" disabled={busy}>
          {busy ? "Please wait…" : submit}
        </button>
      </div>
    </form>
  );
}
