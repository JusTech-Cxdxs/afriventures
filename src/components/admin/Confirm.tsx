"use client";

/** A small button that asks before it acts. */
export function Confirm({ action, id, label, question }: { action: (data: FormData) => Promise<void>; id: number | string; label: string; question: string }) {
  return (
    <form action={action} onSubmit={(e) => !confirm(question) && e.preventDefault()}>
      <input type="hidden" name="id" value={id} />
      <button type="submit">{label}</button>
    </form>
  );
}
