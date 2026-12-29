import Link from "next/link";
import { ActionForm } from "@/components/admin/ActionForm";
import { hasDatabase } from "@/server/db";
import { forgot } from "../actions";

export const metadata = { title: "Forgotten password" };

export default function Forgot() {
  if (!hasDatabase()) return null;
  return (
    <>
      <h1>Forgotten password</h1>
      <ActionForm action={forgot} submit="Email me a link" className="row-one">
        <label>Email<input name="email" type="email" autoComplete="username" required /></label>
      </ActionForm>
      <p><Link href="/admin/sign-in">Back to sign in</Link></p>
    </>
  );
}
