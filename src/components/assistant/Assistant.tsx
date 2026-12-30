"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { SiteContent } from "@/content/types";
import { Icon } from "@/components/Icon";
import { Combo, type Choice } from "@/components/Combo";
import { CHOSEN } from "@/components/page/NearestOffice";
import { addressLine, type Office } from "@/lib/office";
import { realNumber } from "@/lib/phone";
import { Dock } from "./Dock";
import { EnyoAvatar, type EnyoMood } from "./EnyoAvatar";
import { ReplyText } from "./ReplyText";
import styles from "./Assistant.module.css";

type Message = { role: "user" | "assistant"; text: string };
type Props = {
  name: string;
  greeting: string;
  suggestions: string[];
  /** The title of each page, by its address. */
  pages: Record<string, string>;
  words: SiteContent["chat"];
  /** The general contact, shown until the visitor's office is known. */
  company: { name: string; email: string };
};

const KEEP = "assistant";

export function Assistant({ name, greeting, suggestions, pages, words, company }: Props) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"talk" | "contact">("talk");
  const [started, setStarted] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [writing, setWriting] = useState("");
  const [busy, setBusy] = useState(false);
  const [basic, setBasic] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [problem, setProblem] = useState("");
  const [input, setInput] = useState("");
  // The office for this visitor, by the same rule as the contact page.
  const [office, setOffice] = useState<Office | null>(null);
  // The country it belongs to, guessed from the connection until the visitor picks another.
  const [place, setPlace] = useState<{ chosen: string; choices: Choice[]; words: { country: string; none: string; clear: string; open: string } } | null>(null);
  const list = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);

  const fill = (text: string, page = "") => text.replaceAll("{name}", name).replaceAll("{page}", page);
  const page = pages[path];
  const hello = page ? fill(words.pageGreeting, page) : greeting;
  const ideas = (page ? words.pageQuestions.map((q) => fill(q, page)) : suggestions).slice(0, 4);

  useEffect(() => {
    try {
      const kept = JSON.parse(sessionStorage.getItem(KEEP) ?? "null");
      if (kept) {
        setMessages(kept.messages ?? []);
        setStarted(Boolean(kept.started));
      }
    } catch {}
  }, []);
  useEffect(() => {
    try {
      sessionStorage.setItem(KEEP, JSON.stringify({ started, messages: messages.slice(-30) }));
    } catch {}
  }, [started, messages]);
  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight });
  }, [messages, writing, busy, leaving, open, tab]);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [open]);

  const find = (country: string) =>
    fetch(`/api/office?country=${encodeURIComponent(country)}`)
      .then((r) => r.json())
      .then(({ office, ...rest }) => {
        setOffice(office);
        setPlace(rest);
      })
      .catch(() => {});
  useEffect(() => {
    if (open && tab === "contact") find(sessionStorage.getItem(CHOSEN) ?? "");
  }, [open, tab]);
  /** The contact page and its form follow a country chosen here, as this follows one chosen there. */
  const choose = (country: string) => {
    if (country) sessionStorage.setItem(CHOSEN, country);
    else sessionStorage.removeItem(CHOSEN);
    dispatchEvent(new Event(CHOSEN));
    find(country);
  };

  const post = (body: object) => fetch("/api/assistant", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...body, page: path, country: sessionStorage.getItem(CHOSEN) ?? "" }) });
  const sorry = `[${words.contact}](/contact)`;
  const say = (text: string) => setMessages((m) => [...m, { role: "assistant", text }]);

  async function send(text: string) {
    const message = text.trim();
    if (!message || busy) return;
    setMessages((m) => [...m, { role: "user", text: message }]);
    setInput("");
    setBusy(true);
    setWriting("");
    try {
      const response = await post({ action: "message", message });
      if (!response.headers.get("content-type")?.includes("ndjson")) {
        say((await response.json()).reply || sorry);
      } else {
        const reader = response.body!.pipeThrough(new TextDecoderStream()).getReader();
        let rest = "";
        let shown = "";
        let finished = false;
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          const lines = (rest + value).split("\n");
          rest = lines.pop()!;
          for (const line of lines) {
            const part = JSON.parse(line) as { t?: string; reset?: boolean; done?: boolean; reply?: string; basic?: boolean };
            if (part.reset) shown = "";
            if (part.t) shown += part.t;
            if (part.done) {
              finished = true;
              setBasic(Boolean(part.basic));
              say(part.reply || shown);
              shown = "";
            }
            setWriting(shown);
          }
        }
        if (!finished) say(shown || sorry);
      }
    } catch {
      say(sorry);
    }
    setWriting("");
    setBusy(false);
  }

  async function leave(form: HTMLFormElement) {
    const data = Object.fromEntries(new FormData(form));
    setBusy(true);
    setProblem("");
    try {
      const result = await (await post({ action: "leave", ...data })).json();
      if (result.failed) setProblem(result.reply);
      else {
        setLeaving(false);
        say(result.reply);
      }
    } catch {
      say(sorry);
    }
    setBusy(false);
  }

  // A name and email are asked only of someone who wants the team to answer, or after three answers.
  const offer = basic && (messages.filter((m) => m.role === "assistant").length >= 3 || /\b(team|someone|person|human|contact|write|message|call|email|quote|price|buy|order|partner|supply|complain)/i.test([...messages].reverse().find((m) => m.role === "user")?.text ?? ""));
  const mood: EnyoMood = busy ? (writing ? "speaking" : "thinking") : input ? "listening" : messages.at(-1)?.role === "assistant" ? "happy" : "idle";
  // On a phone the sheet covers the page, so following a link closes it.
  const follow = () => matchMedia("(max-width: 40rem)").matches && setOpen(false);
  const here: Office = office ?? { code: "", country: "", company: company.name, email: company.email, address: "", phone: "", whatsapp: "", hours: "" };

  if (!open)
    return (
      <Dock label={fill(words.open)} hide={fill(words.hide)} show={fill(words.show)} onOpen={() => setOpen(true)}>
        <EnyoAvatar mood="wave" size={56} />
      </Dock>
    );

  return (
    <section className={styles.window} role="dialog" aria-label={`${name}, ${words.ai}`} data-assistant>
      <header className={styles.head}>
        <EnyoAvatar mood={mood} level={mood === "speaking" ? 0.8 : 0} size={48} />
        <p>
          <strong>{name}</strong>
          <span>{words.ai}</span>
        </p>
        <button type="button" onClick={() => setOpen(false)} aria-label={words.close}>
          <Icon name="close" />
        </button>
      </header>
      <div className={styles.tabs} role="tablist">
        {(["talk", "contact"] as const).map((t) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)}>
            {words[t]}
          </button>
        ))}
      </div>

      {tab === "contact" ? (
        <>
        {place ? (
          <div className={styles.place}>
            <Combo label={place.words.country} value={place.chosen} onChange={choose} options={place.choices} fixed words={place.words} />
          </div>
        ) : null}
        <ul className={styles.contact}>
          <li className={styles.office}>{here.country ? `${here.company}, ${here.country}` : here.company}</li>
          {realNumber(here.whatsapp) ? <li><a href={`https://wa.me/${here.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener"><Icon name="whatsapp" /><span><strong>{words.whatsappWord}</strong>{here.whatsapp}</span></a></li> : null}
          <li><a href={`mailto:${here.email}`}><Icon name="mail" /><span><strong>{words.email}</strong>{here.email}</span></a></li>
          {here.phone ? <li><div><Icon name="phone" /><span><strong>{words.phone}</strong>{here.phone}</span></div></li> : null}
          {here.address ? <li><div><Icon name="pin" /><span><strong>{words.address}</strong>{addressLine(here)}</span></div></li> : null}
          {here.hours ? <li><div><Icon name="clock" /><span><strong>{words.hours}</strong>{here.hours}</span></div></li> : null}
          <li><a href="/contact#offices" onClick={follow}><Icon name="pin" /><span><strong>{words.offices}</strong></span></a></li>
        </ul>
        </>
      ) : !started ? (
        <div className={styles.start}>
          <EnyoAvatar mood="wave" size={112} />
          <p>{hello}</p>
          <p className={styles.notice}>
            {fill(words.notice)} <a href="/privacy">{words.privacy}</a>
          </p>
          <button type="button" className="button" onClick={() => setStarted(true)}>
            {words.start}
          </button>
        </div>
      ) : (
        <>
          <div ref={list} className={styles.talk} aria-live="polite">
            <div className={styles.theirs}>{hello}</div>
            {messages.map((m, i) => (
              <div key={i} className={m.role === "user" ? styles.mine : styles.theirs}>
                {m.role === "user" ? m.text : <ReplyText text={m.text} follow={follow} />}
              </div>
            ))}
            {writing ? <div className={styles.theirs}><ReplyText text={writing} follow={follow} /></div> : null}
            {busy && !writing ? <p className={styles.wait} role="status">{words.thinking}…</p> : null}
            {leaving ? (
              <form
                className={styles.leave}
                onSubmit={(e) => {
                  e.preventDefault();
                  leave(e.currentTarget);
                }}
              >
                <label>{words.yourName}<input name="name" required maxLength={120} autoComplete="name" /></label>
                <label>{words.yourEmail}<input name="email" type="email" required maxLength={200} autoComplete="email" /></label>
                <label>{words.yourMessage}<textarea name="message" required minLength={5} maxLength={2000} rows={3} /></label>
                {problem ? <p role="alert">{problem}</p> : null}
                <div>
                  <button type="submit" className="button" disabled={busy}>{words.sendMessage}</button>
                  <button type="button" onClick={() => setLeaving(false)}>{words.cancel}</button>
                </div>
              </form>
            ) : null}
          </div>
          <div className={styles.foot}>
            {!messages.length || (offer && !leaving) ? (
              <div className={styles.ideas}>
                {messages.length ? null : ideas.map((q) => <button key={q} type="button" onClick={() => send(q)}>{q}</button>)}
                {offer ? <button type="button" onClick={() => setLeaving(true)}>{words.leave}</button> : null}
              </div>
            ) : null}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
            >
              <textarea
                ref={box}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    send(input);
                  }
                }}
                rows={1}
                maxLength={1500}
                placeholder={words.write}
                aria-label={words.write}
              />
              <button type="submit" disabled={busy || !input.trim()} aria-label={words.send}>
                <Icon name="arrow" />
              </button>
            </form>
          </div>
        </>
      )}
    </section>
  );
}
