"use client";
import { LoadingLeaf } from "@/components/loading/Leaf";
import { startTransition, useActionState, useEffect, useState } from "react";
import type { SiteContent } from "@/content/types";
import { sendEnquiry } from "./send-enquiry";
import styles from "./ContactForm.module.css";

type Props = { teams: SiteContent["contactPage"]["teams"]; labels: SiteContent["contactPage"]["form"]; countries: string[] };

export function ContactForm({ teams, labels, countries }: Props) {
  const [result, send, busy] = useActionState(sendEnquiry, null);
  const [team, setTeam] = useState("");
  // When the form appeared: a form filled in faster than a person can is a machine's.
  const [shown, setShown] = useState(0);
  useEffect(() => {
    setShown(Date.now());
    // A link to a team (here or from another page) chooses it and brings the form into view.
    const ask = () => {
      const id = location.hash.slice(1);
      if (!teams.some((t) => t.id === id)) return;
      setTeam(id);
      requestAnimationFrame(() => document.getElementById("write")?.scrollIntoView({ block: "start" }));
    };
    ask();
    window.addEventListener("hashchange", ask);
    return () => window.removeEventListener("hashchange", ask);
  }, [teams]);

  if (result?.ok) return <p className={styles.done} role="status">{labels.sent}</p>;
  return (
    // Sent by hand, so that a message is never blanked when something goes wrong.
    <form
      action={send}
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => send(data));
      }}
      className={styles.form}
      id="write"
    >
      <h2>{labels.title}</h2>
      <label>
        {labels.team}
        <select name="team" required value={team} onChange={(e) => setTeam(e.target.value)}>
          <option value="">{labels.choose}</option>
          {teams.map((t) => (
            <option key={t.id} value={t.id}>{t.who}</option>
          ))}
        </select>
      </label>
      <div className={styles.two}>
        <label>{labels.name}<input name="name" autoComplete="name" required maxLength={120} /></label>
        <label>{labels.email}<input name="email" type="email" autoComplete="email" required maxLength={200} /></label>
        <label>{labels.phone}<input name="phone" type="tel" autoComplete="tel" maxLength={40} /></label>
        <label>{labels.company}<input name="company" autoComplete="organization" maxLength={160} /></label>
      </div>
      <label>
        {labels.country}
        <select name="country" defaultValue="">
          <option value="">–</option>
          {countries.map((c) => <option key={c}>{c}</option>)}
          <option>{labels.otherCountry}</option>
        </select>
      </label>
      {team === "careers" ? (
        <label>
          {labels.cv}
          <input name="cv" type="file" accept=".pdf,.doc,.docx" />
        </label>
      ) : null}
      <label>{labels.message}<textarea name="message" required minLength={10} maxLength={4000} rows={6} /></label>
      <input type="hidden" name="shown" value={shown} />
      {/* Left empty by people; filled by machines. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className={styles.trap} />
      <p className={styles.privacy}>
        {labels.privacy} <a href="/privacy">{labels.privacyLink}</a>
      </p>
      {result?.error ? <p className={styles.error} role="alert">{labels.errors[result.error]}</p> : null}
      <button type="submit" className="button" disabled={busy}>{busy ? <LoadingLeaf label={labels.sending} /> : labels.send}</button>
    </form>
  );
}
