"use client";
import { useState } from "react";
import { saveTemplate } from "@/app/admin/(panel)/actions";
import { fill, letter } from "@/lib/letter";
import { ActionForm } from "./ActionForm";

const SAMPLE = {
  name: "Ada Obi",
  team: "Customers and distributors",
  number: "128",
  details: "Name: Ada Obi\nEmail: ada@example.com\nPhone: 0800 000 0000",
  message: "Do you deliver to Kano?",
};

/** An email design: its words on one side, how it will look below. */
export function Template({ name, title, words, site }: { name: "reply" | "notice"; title: string; words: { subject: string; text: string }; site: string }) {
  const [subject, setSubject] = useState(words.subject);
  const [text, setText] = useState(words.text);
  const values = { ...SAMPLE, link: `${site}/admin/enquiries/128` };
  return (
    <ActionForm action={saveTemplate} submit="Save design" guard>
      <h3>{title}</h3>
      <input type="hidden" name="name" value={name} />
      <p className="muted">Filled in for you: {name === "reply" ? "{name}, {team}, {number}" : "{name}, {team}, {number}, {details}, {message}, {link}"}</p>
      <div className="row">
        <div style={{ display: "grid", gap: "1rem", alignContent: "start" }}>
          <label>Subject<input name="subject" value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={200} required /></label>
          <label>Words<textarea name="text" value={text} onChange={(e) => setText(e.target.value)} rows={10} maxLength={5000} required /></label>
        </div>
        <div>
          <p className="muted">Preview: {fill(subject, values)}</p>
          <iframe className="mail-preview" title={`Preview of ${title}`} sandbox="" srcDoc={letter(fill(text, values), "")} />
        </div>
      </div>
    </ActionForm>
  );
}
