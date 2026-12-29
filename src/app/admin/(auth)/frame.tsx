import { AuthShell } from "@/components/admin/AuthShell";
import { hasDatabase } from "@/server/db";
import { platform } from "@/server/platform";
import { assistantName } from "@/server/settings";

/** Every page before signing in sits in the same frame. */
export async function Frame({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <AuthShell platform={platform()} assistant={await assistantName()} title={title} subtitle={subtitle}>
      {hasDatabase() ? children : <p>The admin needs a database. Set DATABASE_URL on the server, then run the database setup.</p>}
    </AuthShell>
  );
}
