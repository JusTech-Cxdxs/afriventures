"use client";
import { useState, useTransition } from "react";
import { ReplyText } from "@/components/assistant/ReplyText";
import { tryQuestion } from "./actions";

/** Ask it something before visitors see the answer. */
export function Try() {
  const [asked, setAsked] = useState("");
  const [result, setResult] = useState<Awaited<ReturnType<typeof tryQuestion>> | null>(null);
  const [busy, start] = useTransition();
  return (
    <form
      className="card"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => setResult(await tryQuestion(asked)));
      }}
    >
      <h2>Try a question</h2>
      <label>What a visitor might ask<input name="try" value={asked} onChange={(e) => setAsked(e.target.value)} maxLength={600} /></label>
      {result && "error" in result ? <p className="note bad" role="alert">{result.error}</p> : null}
      {result && "text" in result ? (
        <div className="note" role="status" data-reply>
          <ReplyText text={result.text} follow={() => {}} />
          <p className="muted">{result.basic ? "Answered in the basic mode." : "Answered by the model."}</p>
        </div>
      ) : null}
      <div className="actions">
        <button type="submit" className="button quiet" disabled={busy}>{busy ? "Please wait…" : "Ask"}</button>
      </div>
    </form>
  );
}
