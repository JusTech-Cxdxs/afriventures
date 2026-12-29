import Link from "next/link";
import { AuthForm } from "@/components/admin/AuthForm";
import { forgot } from "../actions";
import { Frame } from "../frame";

export const metadata = { title: "Forgotten password" };

export default function Forgot() {
  return (
    <Frame title="Forgotten password" subtitle="We will email you a link to choose a new one.">
      <AuthForm action={forgot} submit="Email me a link" busyLabel="Sending…">
        <label>Work email<input name="email" type="email" autoComplete="username" placeholder="name@company.com" maxLength={200} required /></label>
      </AuthForm>
      <p className="after"><Link href="/admin/sign-in">Back to sign in</Link></p>
    </Frame>
  );
}
