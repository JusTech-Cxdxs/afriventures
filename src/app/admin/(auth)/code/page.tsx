import { redirect } from "next/navigation";
import { ActionForm } from "@/components/admin/ActionForm";
import { pendingUser } from "@/server/auth";
import { hasDatabase } from "@/server/db";
import { enterCode } from "../actions";

export const metadata = { title: "Second step" };

export default async function Code() {
  if (!hasDatabase()) return null;
  if (!(await pendingUser())) redirect("/admin/sign-in");
  return (
    <>
      <h1>Enter your code</h1>
      <p className="muted">Open your authenticator app and type the six digits shown for Afri Ventures.</p>
      <ActionForm action={enterCode} submit="Continue" className="row-one">
        <label>Code<input name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={8} required autoFocus /></label>
      </ActionForm>
    </>
  );
}
