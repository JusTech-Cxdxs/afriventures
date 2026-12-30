"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { SiteContent } from "@/content/types";
import { Icon } from "@/components/Icon";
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
  company: { email: string; whatsapp: string; address: string; hours: string };
};

const KEEP = "assistant";

/**
 * Keeps the round button clear of the cookie notice, the slider controls and the footer: it moves up
 * above whatever is in its corner, and steps aside when that would take it to the middle of the screen.
 */
function useClearCorner(button: React.RefObject<HTMLButtonElement | null>, open: boolean) {
  useEffect(() => {
    if (open) return;
    let frame = 0;
    const place = () => {
      frame = 0;
      const el = button.current;
      if (!el) return;
      const { offsetWidth: width, offsetHeight: height } = el;
      const gap = 16;
      const left = document.documentElement.clientWidth - gap - width;
      let bottom = gap;
      const boxes = [...document.querySelectorAll("[data-keep-clear]")].map((e) => e.getBoundingClientRect()).filter((r) => r.height && r.right > left && r.top < innerHeight && r.bottom > 0);
      // Lowest first, so that one move cannot land on another.
      for (const r of boxes.sort((a, b) => b.bottom - a.bottom))
        if (r.top < innerHeight - bottom && r.bottom > innerHeight - bottom - height) bottom = innerHeight - r.top + 8;
      el.style.bottom = `${bottom}px`;
      el.dataset.aside = String(bottom > innerHeight * 0.45);
    };
    const soon = () => void (frame ||= requestAnimationFrame(place));
    // Sliders and notices move without a scroll, so it looks again now and then.
    const timer = setInterval(soon, 600);
    soon();
    addEventListener("scroll", soon, { passive: true });
    addEventListener("resize", soon);
    return () => {
      clearInterval(timer);
      cancelAnimationFrame(frame);
      removeEventListener("scroll", soon);
      removeEventListener("resize", soon);
    };
  }, [button, open]);
}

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
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  useClearCorner(button, open);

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

  const post = (body: object) => fetch("/api/assistant", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...body, page: path }) });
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

  const mood: EnyoMood = busy ? (writing ? "speaking" : "thinking") : input ? "listening" : messages.at(-1)?.role === "assistant" ? "happy" : "idle";
  // On a phone the sheet covers the page, so following a link closes it.
  const follow = () => matchMedia("(max-width: 40rem)").matches && setOpen(false);
  const whatsapp = `https://wa.me/${company.whatsapp.replace(/\D/g, "")}`;

  if (!open)
    return (
      <button ref={button} type="button" className={styles.launcher} onClick={() => setOpen(true)} aria-label={fill(words.open)} title={fill(words.open)} data-assistant>
        <EnyoAvatar mood="wave" size={56} />
      </button>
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
        <ul className={styles.contact}>
          {company.whatsapp ? <li><a href={whatsapp} target="_blank" rel="noopener"><Icon name="whatsapp" /><span><strong>{words.whatsappWord}</strong>{company.whatsapp}</span></a></li> : null}
          <li><a href={`mailto:${company.email}`}><Icon name="mail" /><span><strong>{words.email}</strong>{company.email}</span></a></li>
          <li><div><Icon name="pin" /><span><strong>{words.address}</strong>{company.address}</span></div></li>
          <li><div><Icon name="clock" /><span><strong>{words.hours}</strong>{company.hours}</span></div></li>
        </ul>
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
            {!messages.length || (basic && !leaving) ? (
              <div className={styles.ideas}>
                {messages.length ? null : ideas.map((q) => <button key={q} type="button" onClick={() => send(q)}>{q}</button>)}
                {basic ? <button type="button" onClick={() => setLeaving(true)}>{words.leave}</button> : null}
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
