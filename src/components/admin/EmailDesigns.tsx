"use client";
import { useState } from "react";
import { saveTemplate, sendSample } from "@/app/admin/(panel)/actions";
import { build, type Company, EMAILS, type EmailKind, LOGOS, REASONS, type Strip, STRIPS, type Words } from "@/lib/email";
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
  const own = STRIPS.filter((s) => s.kind === kind);
  const [text, setText] = useState(words);
  const [bands, setBands] = useState(strips);
  const [view, setView] = useState<(typeof VIEWS)[number][0]>("desktop");
  const [forMobility, setForMobility] = useState(true);
  const { business, ...parts } = sample(kind, "");
  const about = forMobility ? business : "";
  const band = own.find((s) => s.id === `${kind}-${about}`) ?? own.find((s) => s.id === kind);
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
        {own.map((s) => (
          <fieldset key={s.id} className={styles.band}>
            <legend>Brand logos at the foot{own.length > 1 ? `: ${s.id.endsWith("mobility") ? "about Mobility Solutions" : "all others"}` : ""}</legend>
            <label>Heading<input name={`title:${s.id}`} maxLength={80} value={bands[s.id].title} onChange={(e) => setBands({ ...bands, [s.id]: { ...bands[s.id], title: e.target.value } })} /></label>
            <div className={styles.logos}>
              {LOGOS.map((l) => (
                <label key={l.id} className="check">
                  <input
                    type="checkbox"
                    name={`logo:${s.id}`}
                    value={l.id}
                    checked={bands[s.id].logos.includes(l.id)}
                    onChange={(e) => setBands({ ...bands, [s.id]: { ...bands[s.id], logos: LOGOS.map((x) => x.id).filter((id) => (id === l.id ? e.target.checked : bands[s.id].logos.includes(id))) } })}
                  />
                  {l.name}
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </ActionForm>

      <div className={styles.show}>
        <div className={styles.views} role="group" aria-label="Preview as">
          {VIEWS.map(([id, label]) => (
            <button key={id} type="button" aria-pressed={view === id} onClick={() => setView(id)}>{label}</button>
          ))}
          {own.length > 1 ? <button type="button" aria-pressed={!forMobility} onClick={() => setForMobility(!forMobility)}>{forMobility ? "Show another business" : "Show Mobility"}</button> : null}
        </div>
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
