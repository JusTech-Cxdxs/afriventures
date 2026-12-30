import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/admin/AuthForm";
import { pendingUser } from "@/server/auth";
import { hasDatabase } from "@/server/db";
import { enterCode } from "../actions";
import { Frame } from "../frame";

export const metadata = { title: "Second step" };

export default async function Code({ searchParams }: { searchParams: Promise<{ keep?: string }> }) {
  if (hasDatabase() && !(await pendingUser())) redirect("/admin/sign-in");
  return (
    <Frame title="Enter your code" subtitle="Open your authenticator app and type the six digits shown for Afri Ventures.">
      <AuthForm action={enterCode} submit="Continue" busyLabel="Checking…">
        <input type="hidden" name="remember" value={(await searchParams).keep ? "on" : ""} />
        <label>Code<input name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={8} required autoFocus /></label>
      </AuthForm>
      <p className="after"><Link href="/admin/sign-in">Back to sign in</Link></p>
    </Frame>
  );
}
