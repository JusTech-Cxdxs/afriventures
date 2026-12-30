"use client";
import { useRef, useState } from "react";
import { sendFile } from "@/lib/upload";

export type Item = { src: string; name: string; alt: string; film: boolean; uploaded: boolean };

export const isFilm = (src: string) => /\.mp4($|\?)/.test(src) || src.startsWith("https://");

/** A picture or film: see it, choose another from the library, or upload one. */
export function MediaField({ value, label, film, advice, change }: { value: string; label: string; film: boolean; advice?: string; change: (src: string) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [items, setItems] = useState<Item[] | null>(null);
  const [search, setSearch] = useState("");
  const [note, setNote] = useState("");
  const [progress, setProgress] = useState<number | null>(null);

  async function open() {
    setNote("");
    dialog.current!.showModal();
    const found = (await (await fetch("/admin/library", { cache: "no-store" })).json().catch(() => [])) as Item[];
    setItems(found);
  }
  const choose = (src: string) => {
    change(src);
    dialog.current!.close();
  };
  async function upload(file: File) {
    setProgress(0);
    const result = await sendFile(file, setProgress);
    setProgress(null);
    if (result.src) choose(result.src);
    else setNote(result.error ?? "The upload failed.");
  }
  const shown = (items ?? []).filter((f) => f.film === film && `${f.name} ${f.alt}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="media">
      <span style={{ fontWeight: 600, fontSize: "0.88rem" }}>{label}</span>
      {!value ? <span className="muted">Nothing chosen</span> : film ? <video src={`${value}#t=1.5`} muted controls preload="metadata" /> : /* a plain picture: this is only a preview */ <img src={value} alt="" loading="lazy" />}
      <div className="actions">
        <button type="button" className="button quiet" data-choose={value} onClick={open}>{film ? "Choose film" : "Choose picture"}</button>
        {value ? <button type="button" className="button quiet" onClick={() => change("")}>None</button> : null}
      </div>
      {advice ? <span className="muted">{advice}</span> : null}
      <dialog ref={dialog} className="picker" aria-label={label}>
        <div>
          <div className="head">
            <h2>{film ? "Choose a film" : "Choose a picture"}</h2>
            <button type="button" className="button quiet" onClick={() => dialog.current!.close()}>Close</button>
          </div>
          <label>Upload a new one<input type="file" accept={film ? "video/mp4" : "image/jpeg,image/png,image/webp"} onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} /></label>
          {progress !== null ? <progress value={progress} max={1} aria-label="Uploading" /> : null}
          {note ? <p className="note bad" role="alert">{note}</p> : null}
          {film ? (
            <label>Or the web address of a film (https://…)
              <input type="url" placeholder="https://" onKeyDown={(e) => {
                if (e.key !== "Enter") return;
                e.preventDefault();
                if (e.currentTarget.value.startsWith("https://")) choose(e.currentTarget.value);
              }} onBlur={(e) => e.target.value.startsWith("https://") && choose(e.target.value)} />
            </label>
          ) : null}
          <label>Search<input type="search" value={search} onChange={(e) => setSearch(e.target.value)} /></label>
          {items === null ? <p className="muted">Loading…</p> : null}
          <ul className="grid">
            {shown.slice(0, 120).map((f) => (
              <li key={f.src}>
                <button type="button" className="tile" aria-pressed={f.src === value} data-src={f.src} onClick={() => choose(f.src)}>
                  {f.film ? <video src={`${f.src}#t=1.5`} muted playsInline preload="metadata" /> : <img src={f.src} alt={f.alt} loading="lazy" />}
                  <span>{f.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </dialog>
    </div>
  );
}
