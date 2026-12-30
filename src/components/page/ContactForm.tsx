"use client";
import { LoadingLeaf } from "@/components/loading/Leaf";
import { startTransition, useActionState, useEffect, useState } from "react";
import type { SiteContent } from "@/content/types";
import { sendEnquiry } from "./send-enquiry";
import { CV_DIRECT, CV_MOST, CV_PIECE } from "@/lib/cv";
import { fromTeam, type Kind, KINDS } from "@/lib/kinds";
import { CHOSEN } from "./NearestOffice";
import { ELSEWHERE } from "@/lib/office";
import styles from "./ContactForm.module.css";

type Props = {
  teams: SiteContent["contactPage"]["teams"];
  labels: SiteContent["contactPage"]["form"];
  countries: string[];
  /** The country of the connection, to begin with. */
  guess: string;
  /** The parts of Other Ventures. */
  parts: { id: string; name: string }[];
  businesses: { id: string; name: string }[];
};

export function ContactForm({ teams, labels, countries, guess, parts, businesses }: Props) {
  const [result, send, busy] = useActionState(sendEnquiry, null);
  const [kind, setKind] = useState<Kind | "">("");
  const [business, setBusiness] = useState("");
  const [country, setCountry] = useState(guess);
  // The country chosen for the office above fills the form too.
  useEffect(() => {
    const follow = () => setCountry(sessionStorage.getItem(CHOSEN) ?? guess);
    follow();
    addEventListener(CHOSEN, follow);
    return () => removeEventListener(CHOSEN, follow);
  }, [guess]);
  // A large CV goes ahead of the message, in two pieces.
  const [uploading, setUploading] = useState(false);
  const [problem, setProblem] = useState<"cv" | "failed" | null>(null);

  const submit = async (data: FormData) => {
    setProblem(null);
    const file = data.get("cv");
    if (file instanceof File && file.size > CV_DIRECT) {
      if (file.size > CV_MOST) return setProblem("cv");
      setUploading(true);
      const id = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
      for (const part of [0, 1]) {
        const response = await fetch(`/api/cv?id=${id}&part=${part}`, { method: "POST", body: file.slice(part * CV_PIECE, (part + 1) * CV_PIECE) }).catch(() => null);
        if (!response?.ok) {
          setUploading(false);
          return setProblem("failed");
        }
      }
      setUploading(false);
      data.delete("cv");
      data.set("cvId", id);
      data.set("cvName", file.name);
    }
    startTransition(() => send(data));
  };
  // When the form appeared: a form filled in faster than a person can is a machine's.
  const [shown, setShown] = useState(0);
  useEffect(() => {
    setShown(Date.now());
    // A link to a team (here or from another page) chooses it and brings the form into view.
    const ask = () => {
      const id = location.hash.slice(1);
      if (!teams.some((t) => t.id === id)) return;
      const chosen = fromTeam(id);
      setKind(chosen.kind);
      setBusiness(chosen.business);
      requestAnimationFrame(() => document.getElementById("write")?.scrollIntoView({ block: "start" }));
    };
    ask();
    window.addEventListener("hashchange", ask);
    return () => window.removeEventListener("hashchange", ask);
  }, [teams]);

  if (result?.ok)
    return (
      <p className={styles.done} role="status">
        {labels.sent}
        {result.reference ? <> <strong>{labels.reference.replace("{reference}", result.reference)}</strong></> : null}
      </p>
    );
  return (
    // Sent by hand, so that a message is never blanked when something goes wrong.
    <form
      action={send}
      onSubmit={(event) => {
        event.preventDefault();
        submit(new FormData(event.currentTarget));
      }}
      className={styles.form}
      id="write"
    >
      <h2>{labels.title}</h2>
      <label>
        {labels.kind}
        <select name="kind" required value={kind} onChange={(e) => setKind(e.target.value as Kind)}>
          <option value="">{labels.choose}</option>
          {KINDS.map((k) => (
            <option key={k} value={k}>{labels.kinds[k]}</option>
          ))}
        </select>
      </label>
      <label>
        {labels.business}
        <select name="business" value={business} onChange={(e) => setBusiness(e.target.value)}>
          <option value="">{labels.anyBusiness}</option>
          {businesses.map((b) => (
            <option key={b.id} value={b.id}>{b.name}</option>
          ))}
        </select>
      </label>
      {business === "other-ventures" && parts.length ? (
        <label>
          {labels.part}
          <select name="part" defaultValue="">
            <option value="">{labels.anyBusiness}</option>
            {parts.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
          </select>
        </label>
      ) : null}
      <div className={styles.two}>
        <label>{labels.name}<input name="name" autoComplete="name" required maxLength={120} /></label>
        <label>{labels.email}<input name="email" type="email" autoComplete="email" required maxLength={200} /></label>
        <label>{labels.phone}<input name="phone" type="tel" autoComplete="tel" maxLength={40} /></label>
        {kind === "cv" || kind === "press" ? null : (
          <label>{kind === "partnership" ? labels.companyRequired : labels.company}<input name="company" autoComplete="organization" maxLength={160} required={kind === "partnership"} /></label>
        )}
        {kind === "press" ? <label>{labels.company}<input name="company" autoComplete="organization" maxLength={160} /></label> : null}
        <label>
          {kind === "partnership" ? labels.countryRequired : labels.country}
          <select name="country" value={country} onChange={(e) => setCountry(e.target.value)} required={kind === "partnership"}>
            <option value="">–</option>
            {countries.map((c) => <option key={c}>{c}</option>)}
            <option value={ELSEWHERE}>{labels.otherCountry}</option>
          </select>
        </label>
      </div>
      {kind === "cv" ? (
        <>
          <label>{labels.position}<input name="position" required maxLength={160} /></label>
          <label>
            {labels.cv}
            <input name="cv" type="file" accept=".pdf,.doc,.docx" />
          </label>
        </>
      ) : null}
      <label>{labels.message}<textarea name="message" required minLength={10} maxLength={4000} rows={6} /></label>
      <input type="hidden" name="shown" value={shown} />
      {/* Left empty by people; filled by machines. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className={styles.trap} />
      <p className={styles.privacy}>
        {labels.privacy} <a href="/privacy">{labels.privacyLink}</a>
      </p>
      {problem || result?.error ? <p className={styles.error} role="alert">{labels.errors[problem ?? result!.error!]}</p> : null}
      <button type="submit" className="button" disabled={busy || uploading}>{busy || uploading ? <LoadingLeaf label={labels.sending} /> : labels.send}</button>
    </form>
  );
}
