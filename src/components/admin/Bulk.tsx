"use client";
import { startTransition, useActionState, useRef, useState } from "react";
import { bulkEnquiries } from "@/app/admin/(panel)/actions";

/** Tick several rows, then change their status, give them to someone, or download them. */
export function Bulk({ people, statuses, children }: { people: { id: number; name: string }[]; statuses: string[]; children: React.ReactNode }) {
  const form = useRef<HTMLFormElement>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [result, send, busy] = useActionState(bulkEnquiries, null);
  const boxes = () => [...form.current!.querySelectorAll<HTMLInputElement>('input[name="id"]')];
  const act = (what: string, value: string) => {
    const data = new FormData(form.current!);
    data.set("what", what);
    data.set("value", value);
    startTransition(() => send(data));
  };
  return (
    <form
      ref={form}
      onSubmit={(e) => e.preventDefault()}
      onChange={(e) => {
        const target = e.target as unknown as HTMLInputElement;
        if (target.hasAttribute("data-all")) boxes().forEach((b) => (b.checked = target.checked));
        setPicked(boxes().filter((b) => b.checked).map((b) => b.value));
      }}
      style={{ display: "grid", gap: "0.75rem", minWidth: 0 }}
    >
      {picked.length ? (
        <div className="card actions" style={{ display: "flex" }}>
          <strong>{picked.length} selected</strong>
          <select aria-label="Change status" value="" disabled={busy} onChange={(e) => act("status", e.target.value)} style={{ width: "auto" }}>
            <option value="" disabled>Change status…</option>
            {statuses.map((s) => <option key={s}>{s}</option>)}
          </select>
          <select aria-label="Give to" value="" disabled={busy} onChange={(e) => act("assignee", e.target.value)} style={{ width: "auto" }}>
            <option value="" disabled>Give to…</option>
            <option value="0">Nobody</option>
            {people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <a className="button quiet" href={`/admin/export?ids=${picked.join(",")}`}>Download selected</a>
        </div>
      ) : null}
      {result?.error ? <p className="note bad" role="alert">{result.error}</p> : null}
      {result?.ok ? <p className="note" role="status">{result.ok}</p> : null}
      {children}
    </form>
  );
}
