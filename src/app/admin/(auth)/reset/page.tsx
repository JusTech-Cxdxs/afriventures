import { ActionForm } from "@/components/admin/ActionForm";
import { hasDatabase } from "@/server/db";
import { reset } from "../actions";

export const metadata = { title: "New password", referrer: "no-referrer" };

export default async function Reset({ searchParams }: { searchParams: Promise<{ key?: string }> }) {
  if (!hasDatabase()) return null;
  return (
    <>
      <h1>Choose a new password</h1>
      <ActionForm action={reset} submit="Save password" className="row-one">
        <input type="hidden" name="key" value={(await searchParams).key ?? ""} />
        <label>New password (12 characters or more)<input name="password" type="password" autoComplete="new-password" minLength={12} required /></label>
      </ActionForm>
    </>
  );
}
