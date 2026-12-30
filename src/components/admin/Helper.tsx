"use client";
import { useEffect, useRef, useState } from "react";
import { Dock } from "@/components/assistant/Dock";
import { EnyoAvatar } from "@/components/assistant/EnyoAvatar";
import { ReplyText } from "@/components/assistant/ReplyText";
import { Icon } from "@/components/Icon";
import styles from "./Helper.module.css";

type Message = { role: "user" | "assistant"; text: string };

/** The staff helper: a round button in the corner of the admin that opens a side panel. */
export function Helper({ name }: { name: string }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight });
  }, [messages, busy, open]);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [open]);

  async function send(text: string) {
    if (!text.trim() || busy) return;
    const next: Message[] = [...messages, { role: "user", text: text.trim() }];
    setMessages(next);
    setInput("");
    setBusy(true);
    let reply = "I could not answer just now. Please try again.";
    try {
      reply = (await (await fetch("/admin/assistant-help", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ messages: next }) })).json()).reply || reply;
    } catch {}
    setMessages([...next, { role: "assistant", text: reply }]);
    setBusy(false);
  }

  if (!open)
    return (
      <Dock staff tuckedOnPhones label={`Open ${name}, the staff helper`} hide={`Hide ${name}`} show={`Show ${name}`} onOpen={() => setOpen(true)}>
        <EnyoAvatar mood="idle" size={52} />
      </Dock>
    );

  return (
    <aside className={styles.panel} role="dialog" aria-label={`${name}, the staff helper`}>
      <header>
        <EnyoAvatar mood={busy ? "thinking" : messages.length ? "happy" : "wave"} size={44} />
        <p>
          <strong>{name}</strong>
          <span>Staff helper · Enyo 1.0</span>
        </p>
        <button type="button" onClick={() => setOpen(false)} aria-label="Close">
          <Icon name="close" />
        </button>
      </header>
      <div ref={list} className={styles.talk} aria-live="polite">
        {!messages.length ? (
          <>
            <p>Hello. I explain how this works, draft replies and articles, and look things up. I only read, and only what your role may see.</p>
            {["How do I publish a news article?", "What enquiries are new?", "Draft a reply to the newest enquiry"].map((q) => (
              <button key={q} type="button" className={styles.idea} onClick={() => send(q)}>{q}</button>
            ))}
          </>
        ) : null}
        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? styles.mine : styles.theirs}>
            {m.role === "user" ? m.text : <ReplyText text={m.text} follow={() => setOpen(false)} />}
          </div>
        ))}
        {busy ? <p role="status">Looking into it…</p> : null}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <textarea value={input} onChange={(e) => setInput(e.target.value)} rows={2} maxLength={6000} aria-label="Ask the helper" placeholder="Ask the helper" />
        <button type="submit" disabled={busy || !input.trim()} aria-label="Send">
          <Icon name="arrow" />
        </button>
      </form>
      <small>Check drafts and figures before you use them.</small>
    </aside>
  );
}
