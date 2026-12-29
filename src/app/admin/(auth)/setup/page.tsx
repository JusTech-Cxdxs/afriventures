import { redirect } from "next/navigation";
import { ActionForm } from "@/components/admin/ActionForm";
import { hasDatabase, query } from "@/server/db";
import { setUp } from "../actions";

export const metadata = { title: "First-time setup" };

export default async function Setup() {
  if (!hasDatabase()) return null;
  if ((await query("select 1 from users limit 1")).length) redirect("/admin/sign-in");
  return (
    <>
      <h1>First-time setup</h1>
      <p className="muted">Create the first administrator. The setup code is SETUP_TOKEN in the server settings.</p>
      <ActionForm action={setUp} submit="Create account" className="row-one">
        <label>Setup code<input name="code" type="password" autoComplete="off" required /></label>
        <label>Your name<input name="name" autoComplete="name" required /></label>
        <label>Email<input name="email" type="email" autoComplete="username" required /></label>
        <label>Password (12 characters or more)<input name="password" type="password" autoComplete="new-password" minLength={12} required /></label>
      </ActionForm>
    </>
  );
}
