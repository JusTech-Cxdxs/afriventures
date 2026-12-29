import Link from "next/link";
import { redirect } from "next/navigation";
import { ActionForm } from "@/components/admin/ActionForm";
import { currentUser } from "@/server/auth";
import { hasDatabase, query } from "@/server/db";
import { enter } from "../actions";

export const metadata = { title: "Sign in" };

export default async function SignIn() {
  if (!hasDatabase()) return null;
  if (await currentUser()) redirect("/admin/enquiries");
  if (!(await query("select 1 from users limit 1")).length) redirect("/admin/setup");
  return (
    <>
      <h1>Sign in</h1>
      <ActionForm action={enter} submit="Sign in" className="row-one">
        <label>Email<input name="email" type="email" autoComplete="username" required /></label>
        <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
      </ActionForm>
      <p><Link href="/admin/forgot">Forgotten your password?</Link></p>
    </>
  );
}
