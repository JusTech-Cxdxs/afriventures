import { AuthForm } from "@/components/admin/AuthForm";
import { PasswordField } from "@/components/ejo/PasswordField";
import { reset } from "../actions";
import { Frame } from "../frame";

export const metadata = { title: "New password", referrer: "no-referrer" };

export default async function Reset({ searchParams }: { searchParams: Promise<{ key?: string }> }) {
  return (
    <Frame title="Choose a new password" subtitle="At least 12 characters.">
      <AuthForm action={reset} submit="Save password" busyLabel="Saving…">
        <input type="hidden" name="key" value={(await searchParams).key ?? ""} />
        <PasswordField label="New password" autoComplete="new-password" minLength={12} />
      </AuthForm>
    </Frame>
  );
}
