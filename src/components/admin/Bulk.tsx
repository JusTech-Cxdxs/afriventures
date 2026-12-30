"use client";
import { Combo } from "@/components/Combo";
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
          <span style={{ flex: "0 1 13rem" }}>
            <Combo aria-label="Change status" acts fixed value="" placeholder="Change status…" disabled={busy} onChange={(v) => act("status", v)} options={statuses.map((s) => ({ value: s, label: s }))} />
          </span>
          <span style={{ flex: "0 1 13rem" }}>
            <Combo aria-label="Give to" acts fixed value="" placeholder="Give to…" disabled={busy} onChange={(v) => act("assignee", v)} options={[{ value: "0", label: "Nobody" }, ...people.map((p) => ({ value: String(p.id), label: p.name }))]} />
          </span>
          <a className="button quiet" href={`/admin/export?ids=${picked.join(",")}`}>Download selected</a>
        </div>
      ) : null}
      {result?.error ? <p className="note bad" role="alert">{result.error}</p> : null}
      {result?.ok ? <p className="note" role="status">{result.ok}</p> : null}
      {children}
    </form>
  );
}
