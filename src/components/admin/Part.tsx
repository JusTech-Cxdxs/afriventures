"use client";
import { startTransition, useActionState, useEffect, useState } from "react";
import { type Changed, changePart } from "@/app/admin/(panel)/pages/actions";
import { Icon } from "@/components/Icon";
import { Field, type Names, NamesContext } from "./Editor";
import { setDirty } from "./Unsaved";

type Props = { page: string; index: number; title: string; note?: string; picture: string; path: string; samples: unknown[]; value: unknown; draft: boolean; changed: boolean; history: number; single: boolean; names: Names };

/** One part of a page: closed until opened, with its own Publish. */
export function Part({ page, index, title, note, picture, path, samples, single, names, ...initial }: Props) {
  const [open, setOpen] = useState(single);
  const [value, setValue] = useState(initial.value);
  const [state, setState] = useState({ draft: initial.draft, changed: initial.changed, history: initial.history });
  const [unsaved, setUnsaved] = useState(false);
  const [result, send, busy] = useActionState(async (before: Changed, data: FormData) => {
    const after = await changePart(before, data);
    if (after?.value !== undefined) setValue(after.value);
    if (after?.ok) {
      setUnsaved(false);
      setState({ draft: after.draft!, changed: after.changed!, history: after.history! });
    }
    return after;
  }, null);
  useEffect(() => setDirty(unsaved), [unsaved]);
  const act = (what: string, warning?: string) => {
    if (warning && !confirm(warning)) return;
    const data = new FormData();
    data.set("page", page);
    data.set("index", String(index));
    data.set("what", what);
    data.set("value", JSON.stringify(value));
    startTransition(() => send(data));
  };
  return (
    <section className="part" data-part={index}>
      <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {picture ? <img src={picture} alt="" loading="lazy" /> : <span className="blank"><Icon name="pages" /></span>}
        <span>
          {title} {state.draft ? <span className="tag">draft</span> : null} {unsaved ? <span className="tag">not saved</span> : null}
        </span>
        <Icon name="down" />
      </button>
      {open ? (
        <div className="editor">
          {note ? <p className="muted">{note}</p> : null}
          {state.draft ? <p className="note">You are looking at a draft that visitors do not see yet.</p> : null}
          <NamesContext.Provider value={names}>
          <Field
            value={value}
            samples={samples}
            name=""
            path={path}
            change={(v) => {
              setValue(v);
              setUnsaved(true);
            }}
          />
          </NamesContext.Provider>
          <div className="bar">
            {result?.error ? <p className="note bad" role="alert">{result.error}</p> : null}
            {result?.ok ? (
              <p className="note" role="status">
                {result.ok} {result.link ? <a href={result.link} target="_blank" rel="noopener">See it on the website</a> : null}
              </p>
            ) : null}
            <div className="actions">
              <button type="button" className="button" disabled={busy} onClick={() => act("publish")}>{busy ? "Working…" : "Publish"}</button>
              <button type="button" className="button quiet" disabled={busy} onClick={() => act("preview")}>Preview</button>
              <button type="button" className="button quiet" disabled={busy} onClick={() => act("draft")}>Save draft</button>
              {state.draft ? <button type="button" className="button quiet" disabled={busy} onClick={() => act("discard", "Throw away the draft?")}>Discard draft</button> : null}
              {state.history ? <button type="button" className="button quiet" disabled={busy} onClick={() => act("undo", "Put back what was there before the last publish?")}>Undo last publish</button> : null}
              {state.changed ? <button type="button" className="button quiet" disabled={busy} onClick={() => act("original", "Put this part back as it came with the site?")}>Restore original</button> : null}
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
