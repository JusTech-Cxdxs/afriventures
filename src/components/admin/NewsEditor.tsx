"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { autosave, previewArticle, publishArticle, type Saved, unpublishArticle } from "@/app/admin/(panel)/news/actions";
import type { Article, Block, Shot } from "@/lib/article";
import { MediaField } from "./MediaField";
import { RichText } from "./RichText";
import { setDirty } from "./Unsaved";

type Keyed = Block & { key: number };
type Props = { id: number; initial: Article; published: boolean; scheduled: string; address: string; changed: boolean; categories: string[] };

const NAMES: Record<Block["type"], string> = { paragraph: "Paragraph", heading: "Heading", list: "List", quote: "Quote", picture: "Picture", gallery: "Gallery", film: "Film", button: "Link button" };
const EMPTY: Record<Block["type"], Block> = {
  paragraph: { type: "paragraph", html: "" },
  heading: { type: "heading", text: "" },
  list: { type: "list", ordered: false, items: [] },
  quote: { type: "quote", html: "", by: "" },
  picture: { type: "picture", src: "", alt: "", caption: "" },
  gallery: { type: "gallery", pictures: [] },
  film: { type: "film", src: "", poster: "", caption: "" },
  button: { type: "button", label: "", href: "" },
};
let keys = 0;
const keyed = (b: Block): Keyed => ({ ...structuredClone(b), key: ++keys });
/** For the date-and-time box, which speaks in the writer's own time. */
const local = (iso: string) => (iso ? new Date(new Date(iso).getTime() - new Date(iso).getTimezoneOffset() * 60_000).toISOString().slice(0, 16) : "");

function ShotFields({ shot, change }: { shot: Shot; change: (s: Shot) => void }) {
  return (
    <>
      <MediaField value={shot.src} label="Picture" film={false} advice="Best: at least 1600 px wide." change={(src) => change({ ...shot, src })} />
      <label>Description of the picture (required)<input value={shot.alt} onChange={(e) => change({ ...shot, alt: e.target.value })} /></label>
      <label>Caption under it (optional)<input value={shot.caption} onChange={(e) => change({ ...shot, caption: e.target.value })} /></label>
    </>
  );
}

export function NewsEditor({ id, initial, published, scheduled, address, changed, categories }: Props) {
  const router = useRouter();
  const [a, setA] = useState(() => ({ ...initial, blocks: initial.blocks.map(keyed) }));
  const [when, setWhen] = useState("");
  const [status, setStatus] = useState<Saved>({});
  const [busy, start] = useTransition();
  const [touched, setTouched] = useState(0);
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const latest = useRef(a);
  latest.current = a;
  useEffect(() => setWhen(local(scheduled)), [scheduled]);

  const json = () => JSON.stringify({ ...latest.current, blocks: latest.current.blocks.map(({ key: _, ...b }) => b) });
  /** One thing at a time, so that an older save can never land on top of a newer one. */
  const after = <T,>(job: () => Promise<T>) => {
    const next = queue.current.then(job, job);
    queue.current = next;
    return next;
  };

  useEffect(() => {
    if (!touched) return;
    setDirty(true);
    setStatus({ ok: "Not saved yet…" });
    const t = setTimeout(() => {
      after(async () => {
        const result = await autosave(id, json()).catch((): Saved => ({ error: "Not saved: the connection was lost." }));
        setStatus(result);
        if (!result.error) setDirty(false);
      });
    }, 1200);
    return () => clearTimeout(t);
  }, [touched]);

  const edit = (change: (before: typeof a) => typeof a) => {
    setA(change);
    setTouched((n) => n + 1);
  };
  const set = <K extends keyof Article>(key: K, value: Article[K]) => edit((x) => ({ ...x, [key]: value }));
  const setBlock = (key: number, next: Partial<Block>) => edit((x) => ({ ...x, blocks: x.blocks.map((b) => (b.key === key ? ({ ...b, ...next } as Keyed) : b)) }));
  const move = (i: number, by: number) =>
    edit((x) => {
      const blocks = [...x.blocks];
      [blocks[i], blocks[i + by]] = [blocks[i + by], blocks[i]];
      return { ...x, blocks };
    });
  const insert = (i: number, list: Block[]) => edit((x) => ({ ...x, blocks: [...x.blocks.slice(0, i), ...list.map(keyed), ...x.blocks.slice(i)] }));

  const run = (job: () => Promise<Saved>) =>
    start(async () => {
      const result = await after(job);
      setStatus(result);
      if (!result.error) {
        setDirty(false);
        router.refresh();
      }
    });

  const fields = (b: Keyed, i: number) => {
    switch (b.type) {
      case "paragraph":
        return <RichText label="Paragraph" value={b.html} change={(html) => setBlock(b.key, { html })} paste={(list) => insert(i + 1, list)} />;
      case "heading":
        return <input aria-label="Heading" value={b.text} onChange={(e) => setBlock(b.key, { text: e.target.value })} />;
      case "list":
        return (
          <>
            <RichText label="List, one item on each line" value={b.items.join("<br>")} change={(html) => setBlock(b.key, { items: html.split("<br>").filter((x) => x.trim()) })} />
            <label className="check"><input type="checkbox" checked={b.ordered} onChange={(e) => setBlock(b.key, { ordered: e.target.checked })} />Numbered</label>
          </>
        );
      case "quote":
        return (
          <>
            <RichText label="Quote" value={b.html} change={(html) => setBlock(b.key, { html })} />
            <label>Who said it<input value={b.by} onChange={(e) => setBlock(b.key, { by: e.target.value })} /></label>
          </>
        );
      case "picture":
        return <ShotFields shot={b} change={(s) => setBlock(b.key, s)} />;
      case "gallery":
        return (
          <>
            {b.pictures.map((p, n) => (
              <div key={n} className="block">
                <ShotFields shot={p} change={(s) => setBlock(b.key, { pictures: b.pictures.map((x, m) => (m === n ? s : x)) })} />
                <button type="button" className="button quiet" onClick={() => setBlock(b.key, { pictures: b.pictures.filter((_, m) => m !== n) })}>Take out of the gallery</button>
              </div>
            ))}
            <MediaField value="" label="Add a picture to the gallery" film={false} change={(src) => src && setBlock(b.key, { pictures: [...b.pictures, { src, alt: "", caption: "" }] })} />
          </>
        );
      case "film":
        return (
          <>
            <MediaField value={b.src} label="Film" film advice="MP4, at most 60 MB, or the web address of a larger film." change={(src) => setBlock(b.key, { src })} />
            <MediaField value={b.poster} label="Picture shown before it plays" film={false} change={(poster) => setBlock(b.key, { poster })} />
            <label>Caption<input value={b.caption} onChange={(e) => setBlock(b.key, { caption: e.target.value })} /></label>
          </>
        );
      case "button":
        return (
          <div className="row">
            <label>Words on the button<input value={b.label} onChange={(e) => setBlock(b.key, { label: e.target.value })} /></label>
            <label>Link address<input value={b.href} placeholder="/contact or https://…" onChange={(e) => setBlock(b.key, { href: e.target.value })} /></label>
          </div>
        );
    }
  };

  return (
    <div className="news-editor">
      <div>
        <div className="card">
          <label>Title<input className="title" value={a.title} maxLength={200} onChange={(e) => set("title", e.target.value)} /></label>
          <label>Lead: one or two sentences under the title<textarea value={a.summary} maxLength={500} onChange={(e) => set("summary", e.target.value)} /></label>
        </div>
        {a.blocks.map((b, i) => (
          <div key={b.key} className="block" data-block={b.type}>
            <div className="tools">
              <span>{NAMES[b.type]}</span>
              <button type="button" aria-label={`Move ${NAMES[b.type]} up`} disabled={!i} onClick={() => move(i, -1)}>↑</button>
              <button type="button" aria-label={`Move ${NAMES[b.type]} down`} disabled={i === a.blocks.length - 1} onClick={() => move(i, 1)}>↓</button>
              <button type="button" aria-label={`Remove ${NAMES[b.type]}`} onClick={() => edit((x) => ({ ...x, blocks: x.blocks.filter((y) => y.key !== b.key) }))}>✕</button>
            </div>
            {fields(b, i)}
          </div>
        ))}
        <div className="add" role="group" aria-label="Add to the article">
          {(Object.keys(NAMES) as Block["type"][]).map((type) => (
            <button key={type} type="button" className="button quiet" onClick={() => insert(a.blocks.length, [EMPTY[type]])}>+ {NAMES[type]}</button>
          ))}
        </div>
      </div>

      <div>
        <div className="card">
          <MediaField value={a.picture.src} label="Main picture" film={false} advice="Best: wide, at least 2400 × 1350 px." change={(src) => set("picture", { ...a.picture, src })} />
          <label>Description of the main picture (required)<input value={a.picture.alt} onChange={(e) => set("picture", { ...a.picture, alt: e.target.value })} /></label>
          <label>Category<input list="categories" value={a.category} maxLength={60} onChange={(e) => set("category", e.target.value)} /></label>
          <datalist id="categories">{categories.map((c) => <option key={c} value={c} />)}</datalist>
          <label>Author<input value={a.author} maxLength={100} onChange={(e) => set("author", e.target.value)} /></label>
          <label>Date shown on the article<input type="date" value={a.date} onChange={(e) => set("date", e.target.value)} /></label>
          <label>When to publish (empty: now)<input type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} /></label>
          <label>Address of the article<input value={a.slug} placeholder="made from the title" maxLength={80} onChange={(e) => set("slug", e.target.value)} /></label>
        </div>
        <details className="card">
          <summary>For search engines</summary>
          <label>Title in search results<input value={a.seoTitle} maxLength={70} onChange={(e) => set("seoTitle", e.target.value)} /></label>
          <label>Description in search results<textarea value={a.seoDescription} maxLength={200} onChange={(e) => set("seoDescription", e.target.value)} /></label>
        </details>
      </div>

      <div className="savebar">
        {status.error ? <p className="note bad" role="alert">{status.error}</p> : null}
        <div className="actions">
          <button type="button" className="button" disabled={busy} onClick={() => run(() => publishArticle(id, json(), when ? new Date(when).toISOString() : ""))}>
            {when && new Date(when) > new Date() ? "Schedule" : published ? "Publish changes" : "Publish"}
          </button>
          <button type="button" className="button quiet" disabled={busy} onClick={() => start(async () => { await after(() => autosave(id, json())); setDirty(false); await previewArticle(id); })}>Preview</button>
          {published ? <button type="button" className="button quiet" disabled={busy} onClick={() => confirm("Take this article off the website?") && run(() => unpublishArticle(id))}>Unpublish</button> : null}
          {published && !scheduled ? <a href={`/news/${status.slug ?? address}`} target="_blank" rel="noopener">See it on the website</a> : null}
          <span className="muted" role="status">{status.ok ?? (changed ? "There are changes that are not published" : "")}</span>
        </div>
      </div>
    </div>
  );
}
