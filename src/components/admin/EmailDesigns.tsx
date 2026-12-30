"use client";
import { useState } from "react";
import { saveTemplate, sendSample } from "@/app/admin/(panel)/actions";
import { build, type Company, EMAILS, type EmailKind, LOGOS, REASONS, type Strip, stripOf, stripsFor, type Words } from "@/lib/email";
import { sample } from "@/lib/email-sample";
import { ActionForm } from "./ActionForm";
import styles from "./EmailDesigns.module.css";

const VIEWS = [["desktop", "Desktop"], ["phone", "Phone"], ["dark", "Dark"]] as const;
const FIELDS: [keyof Words, string, number][] = [
  ["subject", "Subject line", 1], ["label", "Small label above the heading", 1], ["heading", "Heading", 1], ["text", "Message", 4], ["button", "Words on the button", 1], ["note", "Small print under it", 3],
];

/** One email: its words and brand logos on one side, exactly how it will arrive on the other. */
export function EmailDesign({ kind, words, strips, company, me }: { kind: EmailKind; words: Words; strips: Record<string, Strip>; company: Company; me: string }) {
  const email = EMAILS.find((e) => e.kind === kind)!;
  const own = stripsFor(kind);
  const [text, setText] = useState(words);
  const [bands, setBands] = useState(strips);
  const [view, setView] = useState<(typeof VIEWS)[number][0]>("desktop");
  const { business, ...parts } = sample(kind, "");
  const [about, setAbout] = useState(stripOf(kind, business)?.id ?? "");
  const band = own.find((s) => s.id === about);
  const mail = build({
    ...parts,
    words: text,
    staff: email.staff,
    company,
    site: "",
    strip: band ? bands[band.id] : undefined,
    reason: email.staff ? REASONS.staff : kind === "cv" ? REASONS.cv : REASONS.visitor,
    dark: view === "dark",
  });
  return (
    <div className={styles.design}>
      <ActionForm key={kind} action={saveTemplate} submit="Save this email" guard>
        <h2>{email.title}</h2>
        <p className="muted">{email.when} Filled in for you: {"{name}, {reference}, {team}, {count}"}.</p>
        <input type="hidden" name="kind" value={kind} />
        {FIELDS.map(([key, label, rows]) => {
          const set = (value: string) => setText({ ...text, [key]: value });
          return (
            <label key={key}>
              {label}
              {rows > 1 ? <textarea name={key} rows={rows} maxLength={3000} value={text[key]} onChange={(e) => set(e.target.value)} /> : <input name={key} maxLength={200} value={text[key]} onChange={(e) => set(e.target.value)} />}
            </label>
          );
        })}
        {own.length ? (
          <>
            <h3 className={styles.foot}>The strip at the foot</h3>
            <p className="muted">It follows the business the email is about, so the brands of one never show under another.</p>
          </>
        ) : null}
        {own.map((s) => {
          const change = (next: Partial<Strip>) => setBands({ ...bands, [s.id]: { ...bands[s.id], ...next } });
          return (
            // Each is closed until wanted, but all are sent when the email is saved.
            <details key={s.id} className={styles.band} open={own.length === 1} onToggle={(e) => e.currentTarget.open && setAbout(s.id)}>
              <summary>{s.title}</summary>
              <label>Heading<input name={`title:${s.id}`} maxLength={80} value={bands[s.id].title} onChange={(e) => change({ title: e.target.value })} /></label>
              {s.allowed.length ? (
                <div className={styles.logos}>
                  {LOGOS.filter((l) => s.allowed.includes(l.id)).map((l) => (
                    <label key={l.id} className="check">
                      <input
                        type="checkbox"
                        name={`logo:${s.id}`}
                        value={l.id}
                        checked={bands[s.id].logos.includes(l.id)}
                        onChange={(e) => change({ logos: s.allowed.filter((id) => (id === l.id ? e.target.checked : bands[s.id].logos.includes(id))) })}
                      />
                      {l.name}
                    </label>
                  ))}
                </div>
              ) : (
                <label>Words (no brand logo belongs here)<textarea name={`words:${s.id}`} rows={2} maxLength={200} value={bands[s.id].text ?? ""} onChange={(e) => change({ text: e.target.value })} /></label>
              )}
            </details>
          );
        })}
      </ActionForm>

      <div className={styles.show}>
        <div className={styles.views} role="group" aria-label="Preview as">
          {VIEWS.map(([id, label]) => (
            <button key={id} type="button" aria-pressed={view === id} onClick={() => setView(id)}>{label}</button>
          ))}
        </div>
        {own.length > 1 ? (
          <label>
            Show the email about
            <select value={about} onChange={(e) => setAbout(e.target.value)}>
              {own.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
            </select>
          </label>
        ) : null}
        <p className="muted">Subject: {mail.subject}</p>
        <iframe className={styles.frame} data-view={view} title={`Preview of ${email.title}`} sandbox="" srcDoc={mail.html} />
        <ActionForm action={sendSample} submit="Send me a test" className={styles.send} quiet>
          <input type="hidden" name="kind" value={kind} />
          <p className="muted">Sends the saved email, with made-up details, to {me}.</p>
        </ActionForm>
      </div>
    </div>
  );
}
