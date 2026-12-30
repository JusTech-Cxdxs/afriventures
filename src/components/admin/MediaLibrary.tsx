"use client";
import { Combo } from "@/components/Combo";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { deleteFile, describeFile, replaceFile } from "@/app/admin/(panel)/media/actions";
import { sendFile } from "@/lib/upload";
import { ActionForm, type Result } from "./ActionForm";
import { type Item, MediaField } from "./MediaField";

type File_ = Item & { size: number; where: string[]; pixels: number; needs: number };
const low = (f: File_) => f.pixels > 0 && f.pixels < f.needs;
type Sending = { name: string; done: number; error?: string };

const FILTERS = [["all", "All"], ["pictures", "Pictures"], ["films", "Films"], ["uploaded", "Uploaded"], ["unused", "Not used"], ["low", "Low quality"]] as const;
const size = (n: number) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.ceil(n / 1024)} KB`);

/** All pictures and films in one grid. */
export function MediaLibrary({ files }: { files: File_[] }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number][0]>("all");
  const [chosen, setChosen] = useState("");
  const [sending, setSending] = useState<Sending[]>([]);
  const [over, setOver] = useState(false);
  const [result, setResult] = useState<Result>(null);
  const [busy, start] = useTransition();
  const dialog = useRef<HTMLDialogElement>(null);
  const file = files.find((f) => f.src === chosen);

  async function upload(list: FileList) {
    const items = [...list];
    setSending(items.map((f) => ({ name: f.name, done: 0 })));
    // One after another: kinder to a slow line.
    for (const [i, f] of items.entries()) {
      const answer = await sendFile(f, (done) => setSending((s) => s.map((x, n) => (n === i ? { ...x, done } : x))));
      if (answer.error) setSending((s) => s.map((x, n) => (n === i ? { ...x, error: answer.error } : x)));
    }
    router.refresh();
  }
  const run = (job: () => Promise<Result>, close?: boolean) =>
    start(async () => {
      const answer = await job();
      setResult(answer);
      if (answer?.ok && close) dialog.current?.close();
      router.refresh();
    });
  const shown = files.filter(
    (f) =>
      (filter === "all" || (filter === "pictures" && !f.film) || (filter === "films" && f.film) || (filter === "uploaded" && f.uploaded) || (filter === "unused" && !f.where.length) || (filter === "low" && low(f))) &&
      `${f.name} ${f.alt} ${f.where.join(" ")}`.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <>
      <label
        className="drop"
        data-over={over || undefined}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          if (e.dataTransfer.files.length) upload(e.dataTransfer.files);
        }}
      >
        <strong>Drop pictures and films here, or choose several</strong>
        <span className="muted">JPEG, PNG or WebP up to 15 MB; MP4 up to 60 MB.</span>
        <input type="file" multiple accept="image/jpeg,image/png,image/webp,video/mp4" onChange={(e) => e.target.files?.length && upload(e.target.files)} />
      </label>
      {sending.map((s, i) => (
        <div key={i} className="card" role="status">
          <span>{s.name}: {s.error ? <span className="note bad">{s.error}</span> : s.done === 1 ? "uploaded" : "uploading…"}</span>
          {s.error ? null : <progress value={s.done} max={1} />}
        </div>
      ))}
      {result?.ok ? <p className="note" role="status">{result.ok}</p> : null}

      <div className="filters">
        <label>Search<input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Name, description or page" /></label>
        <Combo label="Show" fixed value={filter} onChange={(v) => setFilter(v as typeof filter)} options={FILTERS.map(([id, label]) => ({ value: id, label }))} />
      </div>
      <p className="muted">{shown.length} of {files.length} files</p>

      <ul className="grid">
        {shown.map((f) => (
          <li key={f.src}>
            <button type="button" className="tile" data-src={f.src} onClick={() => { setChosen(f.src); setResult(null); dialog.current!.showModal(); }}>
              {f.film ? <video src={`${f.src}#t=1.5`} muted playsInline preload="metadata" /> : <img src={f.src} alt={f.alt} loading="lazy" />}
              <span>{f.name}</span>
              {low(f) ? <span className="tag">Low quality</span> : null}
              <span className="muted">{f.where.length ? `Used in ${f.where.length}` : "Not used"}{f.size ? ` · ${size(f.size)}` : ""}</span>
            </button>
          </li>
        ))}
      </ul>

      <dialog ref={dialog} className="picker" aria-label="File" onClose={() => setChosen("")}>
        {file ? (
          <div key={file.src}>
            <div className="head">
              <h2 style={{ overflowWrap: "anywhere" }}>{file.name}</h2>
              <button type="button" className="button quiet" onClick={() => dialog.current!.close()}>Close</button>
            </div>
            <div className="media">
              {file.film ? <video src={`${file.src}#t=1.5`} controls preload="metadata" /> : <img src={file.src} alt={file.alt} />}
            </div>
            {low(file) ? <p className="note bad">Low quality: this picture is {file.pixels} px wide and is shown up to {file.needs} px wide. Choose a larger one below to replace it everywhere.</p> : null}
            {result?.error ? <p className="note bad" role="alert">{result.error}</p> : null}
            {file.uploaded ? (
              <ActionForm action={describeFile} submit="Save description">
                <input type="hidden" name="src" value={file.src} />
                <input type="hidden" name="name" value={file.name} />
                <label>Description<input name="alt" defaultValue={file.alt} maxLength={300} /></label>
              </ActionForm>
            ) : (
              <p className="muted">{file.alt || "This file came with the site."}</p>
            )}
            <div>
              <h3>Where it is used</h3>
              {file.where.length ? <ul className="plain-list">{file.where.map((w) => <li key={w}>{w}</li>)}</ul> : <p className="muted">Nowhere at the moment.</p>}
            </div>
            {file.where.length ? (
              <MediaField
                value=""
                label="Replace it everywhere it is used with another"
                film={file.film}
                change={(to) => to && to !== file.src && confirm("Replace this file in every place listed above? The website changes at once.") && run(() => replaceFile(file.src, to), true)}
              />
            ) : null}
            {file.uploaded ? (
              <div className="actions">
                <button type="button" className="button danger" disabled={busy} onClick={() => confirm(file.where.length ? `This file is in use (${file.where.join(", ")}). Delete it anyway? Those places get back what the site came with.` : "Delete this file for good?") && run(() => deleteFile(file.src), true)}>
                  Delete
                </button>
              </div>
            ) : null}
          </div>
        ) : null}
      </dialog>
    </>
  );
}
