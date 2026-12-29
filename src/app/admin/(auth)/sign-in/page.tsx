import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/admin/AuthForm";
import { PasswordField } from "@/components/ejo/PasswordField";
import { currentUser } from "@/server/auth";
import { hasDatabase, query } from "@/server/db";
import { enter } from "../actions";
import { Frame } from "../frame";

export const metadata = { title: "Sign in" };

export default async function SignIn() {
  if (hasDatabase()) {
    if (await currentUser()) redirect("/admin");
    if (!(await query("select 1 from users limit 1")).length) redirect("/admin/setup");
  }
  return (
    <Frame title="Welcome back" subtitle="Sign in to your staff account to continue.">
      <AuthForm action={enter} submit="Sign in" busyLabel="Signing in…">
        <label>Work email<input name="email" type="email" autoComplete="username" placeholder="name@company.com" maxLength={200} required /></label>
        <PasswordField label="Password" autoComplete="current-password" />
        <label className="check"><input type="checkbox" name="remember" defaultChecked />Keep me signed in on this device</label>
      </AuthForm>
      <p className="after"><Link href="/admin/forgot">Forgotten your password?</Link></p>
    </Frame>
  );
}
