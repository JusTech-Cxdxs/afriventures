import { redirect } from "next/navigation";
import { AuthForm } from "@/components/admin/AuthForm";
import { PasswordField } from "@/components/ejo/PasswordField";
import { hasDatabase, query } from "@/server/db";
import { setUp } from "../actions";
import { Frame } from "../frame";

export const metadata = { title: "First-time setup" };

export default async function Setup() {
  if (hasDatabase() && (await query("select 1 from users limit 1")).length) redirect("/admin/sign-in");
  return (
    <Frame title="First-time setup" subtitle="Create the main administrator. This page closes for good afterwards.">
      <AuthForm action={setUp} submit="Create the account" busyLabel="Setting up…">
        <label>Setup code<input name="code" type="password" autoComplete="off" placeholder="SETUP_TOKEN from the server settings" required /></label>
        <label>Your full name<input name="name" autoComplete="name" required /></label>
        <label>Your email<input name="email" type="email" autoComplete="username" required /></label>
        <PasswordField label="Password (12 characters or more)" autoComplete="new-password" minLength={12} />
      </AuthForm>
    </Frame>
  );
}
