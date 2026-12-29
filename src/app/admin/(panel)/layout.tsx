import Image from "next/image";
import { redirect } from "next/navigation";
import { Nav } from "@/components/admin/Nav";
import { credit } from "@/server/credit";
import { requireUser } from "@/server/auth";
import { hasDatabase } from "@/server/db";
import { leave } from "./actions";

export const dynamic = "force-dynamic";

export default async function Layout({ children }: { children: React.ReactNode }) {
  if (!hasDatabase()) redirect("/admin/sign-in");
  const user = await requireUser();
  const links: [string, string][] = [["/admin/enquiries", "Enquiries"], ["/admin/content", "Website content"], ["/admin/visitors", "Visitors"]];
  if (user.role === "admin") links.push(["/admin/contacts", "Contacts"], ["/admin/email", "Email"], ["/admin/people", "People"], ["/admin/activity", "Activity"]);
  return (
    <div className="shell">
      <div className="side">
        <Image src="/brand/logo.png" alt="Afri Ventures" width={186} height={44} className="onLight" />
        <Image src="/brand/logo-on-dark.png" alt="Afri Ventures" width={186} height={44} className="onDark" />
        <Nav links={links} />
        <form action={leave}>
          <button type="submit">Sign out ({user.name})</button>
        </form>
      </div>
      <main className="page">
        {children}
        {credit() ? <p className="credit">{credit()}</p> : null}
      </main>
    </div>
  );
}
