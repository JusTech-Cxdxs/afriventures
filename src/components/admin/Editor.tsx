"use client";
import { startTransition, useActionState, useState } from "react";
import { type Changed, changeContent } from "@/app/admin/(panel)/content/actions";
import { CHOICES, entries, FIXED, isMedia, isPlain, keysOf, type Plain, under } from "@/content/shape";

type Library = { src: string; name: string }[];
type Props = { value: unknown; samples: unknown[]; name: string; path: string; library: Library; optional?: boolean; change: (value: unknown) => void };

const LONG = ["text", "summary", "description", "intro", "alt", "lead", "homeText", "facts", "note", "sent", "privacy"];
const words = (key: string) => (key === "href" ? "Link address" : key === "src" ? "File" : key.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/^./, (c) => c.toUpperCase()).replace("Cta", "Main button"));
const nameOf = (item: unknown, index: number) => {
  if (typeof item === "string") return `${index + 1}`;
  const o = item as Plain;
  return String(o.title || o.name || o.label || o.who || o.place || o.heading || o.alt || `${index + 1}`);
};

/** A picture or film: pick one already on the site, or upload a new one. */
function Media({ value, name, library, change }: Pick<Props, "name" | "library" | "change"> & { value: string }) {
  const [note, setNote] = useState("");
  const [added, setAdded] = useState<Library>([]);
  const all = [...added, ...library];
  const film = value.endsWith(".mp4");

  async function upload(file: File) {
    setNote("Uploading…");
    const body = new FormData();
    body.set("file", file);
    const response = await fetch("/admin/upload", { method: "POST", body });
    const result: { src?: string; error?: string } = await response.json().catch(() => ({ error: "The upload failed." }));
    if (!result.src) return setNote(result.error ?? "The upload failed.");
    setAdded((a) => [{ src: result.src!, name: file.name }, ...a]);
    change(result.src);
    setNote("Uploaded.");
  }

  return (
    <div className="media">
      {!value ? null : film ? <video src={value} muted controls preload="metadata" /> : /* a plain picture: this is only a small preview */ <img src={value} alt="" loading="lazy" />}
      <label>
        {words(name)}
        <select value={value} onChange={(e) => change(e.target.value)}>
          <option value="">None</option>
          {all.map((f) => (
            <option key={f.src} value={f.src}>{f.name}</option>
          ))}
        </select>
      </label>
      <label>
        Or upload a new file
        <input type="file" accept="image/jpeg,image/png,image/webp,video/mp4" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
      </label>
      {note ? <p className="muted" role="status">{note}</p> : null}
    </div>
  );
}

function Field({ value, samples, name, path, library, optional, change }: Props) {
  if (value === undefined) {
    const example = samples[0];
    if (typeof example === "object") return <button type="button" className="button quiet" onClick={() => change(structuredClone(example))}>Add {words(name).toLowerCase()}</button>;
  }

  if (samples.some(Array.isArray)) {
    const list = (value ?? []) as unknown[];
    const items = entries(samples);
    const fixed = FIXED.includes(path);
    const set = (next: unknown[]) => change(next);
    const move = (from: number, by: number) => {
      const next = [...list];
      [next[from], next[from + by]] = [next[from + by], next[from]];
      set(next);
    };
    return (
      <fieldset className="group">
        <legend>{words(name)}</legend>
        {list.map((item, i) => {
          const controls = fixed ? null : (
            <div className="actions">
              <button type="button" className="button quiet" disabled={!i} onClick={() => move(i, -1)}>Move up</button>
              <button type="button" className="button quiet" disabled={i === list.length - 1} onClick={() => move(i, 1)}>Move down</button>
              <button type="button" className="button quiet" onClick={() => set(list.filter((_, n) => n !== i))}>Remove</button>
            </div>
          );
          const field = <Field value={item} samples={items} name={name} path={path} library={library} change={(v) => set(list.map((x, n) => (n === i ? v : x)))} />;
          return isPlain(item) ? (
            <details key={i}>
              <summary>{nameOf(item, i)}</summary>
              {field}
              {controls}
            </details>
          ) : (
            <div key={i} className="entry">
              {field}
              {controls}
            </div>
          );
        })}
        {fixed ? null : (
          <button type="button" className="button quiet" onClick={() => set([...list, structuredClone(list.at(-1) ?? items[0])])}>
            {list.length ? "Add another (copies the last one)" : "Add"}
          </button>
        )}
      </fieldset>
    );
  }

  if (isPlain(value)) {
    const { all, required } = keysOf(samples);
    const object = value;
    const fields = all.map((key) => {
      const set = (v: unknown) => {
        const next = { ...object, [key]: v };
        if (!required.includes(key) && (v === "" || v === false || v === undefined)) delete next[key];
        change(next);
      };
      return <Field key={key} value={object[key]} samples={under(samples, key)} name={key} path={path ? `${path}.${key}` : key} library={library} optional={!required.includes(key)} change={set} />;
    });
    return path && name && !/^\d/.test(name) ? (
      <fieldset className="group">
        <legend>{words(name)}</legend>
        {fields}
        {optional ? <button type="button" className="button quiet" onClick={() => change(undefined)}>Remove {words(name).toLowerCase()}</button> : null}
      </fieldset>
    ) : (
      <div className="group">{fields}</div>
    );
  }

  if (samples.some((s) => typeof s === "boolean"))
    return (
      <label className="check">
        <input type="checkbox" checked={Boolean(value)} onChange={(e) => change(e.target.checked)} />
        {words(name)}
      </label>
    );

  const text = String(value ?? "");
  if (isMedia(samples)) return <Media value={text} name={name} library={library} change={change} />;
  if (CHOICES.includes(name))
    return (
      <label>
        {words(name)}
        <select value={text} onChange={(e) => change(e.target.value)}>
          {optional ? <option value="">Usual</option> : null}
          {[...new Set(samples as string[])].map((s) => <option key={s}>{s}</option>)}
        </select>
      </label>
    );
  // The addresses of the site's own pages and teams are what links and saved enquiries point to.
  const fixed = (name === "slug" || name === "id") && FIXED.includes(path.slice(0, -name.length - 1));
  const long = LONG.includes(name) || text.length > 70;
  return (
    <label>
      {words(name)}
      {long ? (
        <textarea value={text} onChange={(e) => change(e.target.value)} />
      ) : (
        <input type={name === "closes" ? "date" : "text"} value={text} readOnly={fixed} onChange={(e) => change(e.target.value)} />
      )}
    </label>
  );
}

export function Editor({ section, initial, sample, library, draft, changed, history }: { section: string; initial: unknown; sample: unknown; library: Library; draft: boolean; changed: boolean; history: number }) {
  const [value, setValue] = useState(initial);
  const [result, send, busy] = useActionState(async (before: Changed, data: FormData) => {
    const after = await changeContent(before, data);
    if (after?.value !== undefined) setValue(after.value);
    return after;
  }, null);
  const act = (what: string, warning?: string) => {
    if (warning && !confirm(warning)) return;
    const data = new FormData();
    data.set("section", section);
    data.set("what", what);
    data.set("value", JSON.stringify(value));
    startTransition(() => send(data));
  };
  return (
    <div className="editor">
      {draft ? <p className="note">You are looking at a draft that visitors do not see yet.</p> : null}
      <Field value={value} samples={[sample]} name="" path={section} library={library} change={setValue} />
      <div className="bar">
        {result?.error ? <p className="note bad" role="alert">{result.error}</p> : null}
        {result?.ok ? <p className="note" role="status">{result.ok}</p> : null}
        <div className="actions">
          <button type="button" className="button" disabled={busy} onClick={() => act("publish")}>Publish</button>
          <button type="button" className="button quiet" disabled={busy} onClick={() => act("preview")}>Preview</button>
          <button type="button" className="button quiet" disabled={busy} onClick={() => act("draft")}>Save draft</button>
          {draft ? <button type="button" className="button quiet" disabled={busy} onClick={() => act("discard", "Throw away the draft?")}>Discard draft</button> : null}
          {history ? <button type="button" className="button quiet" disabled={busy} onClick={() => act("undo", "Put back what was there before the last publish?")}>Undo last publish</button> : null}
          {changed ? <button type="button" className="button quiet" disabled={busy} onClick={() => act("original", "Put this part back as it came with the site?")}>Restore original</button> : null}
        </div>
      </div>
    </div>
  );
}
