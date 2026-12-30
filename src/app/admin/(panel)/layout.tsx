import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AdminShell, type Group } from "@/components/admin/AdminShell";
import { NavProgress } from "@/components/ejo/NavProgress";
import { Helper } from "@/components/admin/Helper";
import { Unsaved } from "@/components/admin/Unsaved";
import { type Area, can, ROLES } from "@/lib/roles";
import { seen } from "@/server/access";
import { requireUser } from "@/server/auth";
import { assistantName } from "@/server/settings";
import { hasDatabase, query } from "@/server/db";
import { platform } from "@/server/platform";
import { leave } from "./actions";

export const dynamic = "force-dynamic";

type Link = Group["links"][number] & { area: Area };
const MENU: { title: string; links: Link[] }[] = [
  {
    title: "Work",
    links: [
      { area: "dashboard", href: "/admin", label: "Dashboard", icon: "dashboard" },
      { area: "enquiries", href: "/admin/enquiries", label: "Enquiries", icon: "inbox" },
      { area: "news", href: "/admin/news", label: "News", icon: "news" },
      { area: "jobs", href: "/admin/jobs", label: "Job openings", icon: "careers" },
    ],
  },
  {
    title: "Website",
    links: [
      { area: "pages", href: "/admin/pages", label: "Pages", icon: "pages" },
      { area: "media", href: "/admin/media", label: "Media library", icon: "image" },
      { area: "logos", href: "/admin/logos", label: "Logos and certifications", icon: "badge" },
      { area: "companies", href: "/admin/companies", label: "Companies and offices", icon: "building" },
      { area: "menus", href: "/admin/menus", label: "Menus and footer", icon: "menu" },
      { area: "assistant", href: "/admin/assistant", label: "Assistant", icon: "screen" },
    ],
  },
  {
    title: "Settings",
    links: [
      { area: "teams", href: "/admin/teams", label: "Teams and addresses", icon: "team" },
      { area: "email", href: "/admin/email", label: "Email (SMTP)", icon: "mail" },
      { area: "people", href: "/admin/people", label: "People", icon: "people" },
      { area: "activity", href: "/admin/activity", label: "Activity", icon: "activity" },
    ],
  },
];

export default async function Layout({ children }: { children: React.ReactNode }) {
  if (!hasDatabase()) redirect("/admin/sign-in");
  const user = await requireUser();
  const own = seen(user, 1);
  const [{ count }] = await query<{ count: string }>(`select count(*) from enquiries where status = 'new' and ${own.sql}`, own.values);
  const groups = MENU.map((g) => ({
    title: g.title,
    links: g.links.filter((l) => can(user, l.area)).map(({ area, ...l }) => (area === "enquiries" ? { ...l, count: Number(count) } : l)),
  })).filter((g) => g.links.length);
  return (
    <AdminShell groups={groups} user={{ name: user.name, email: user.email, role: ROLES[user.role] }} platform={platform()} enquiries={Number(count)} leave={leave}>
      <Suspense>
        <NavProgress />
      </Suspense>
      <Unsaved />
      {children}
      <Helper name={await assistantName()} />
    </AdminShell>
  );
}
