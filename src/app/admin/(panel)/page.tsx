import Link from "next/link";
import { can } from "@/lib/roles";
import { seen } from "@/server/access";
import { requireUser } from "@/server/auth";
import { query } from "@/server/db";
import { mailSettings } from "@/server/mail";
import { contacts, teams } from "@/server/settings";

export const metadata = { title: "Dashboard" };

const count = async (sql: string, values: unknown[] = []) => Number((await query<{ n: string }>(sql, values))[0].n ?? 0);

export default async function Dashboard() {
  const user = await requireUser("dashboard");
  const own = seen(user, 1);
  const enquiries = (extra: string) => count(`select count(*) as n from enquiries where ${own.sql} and ${extra}`, own.values);
  const [fresh, waiting, cvs] = await Promise.all([enquiries("status = 'new'"), enquiries("status in ('new', 'in progress') and created_at < now() - interval '2 days'"), enquiries("kind = 'cv' and created_at > now() - interval '7 days'")]);
  const website = can(user, "pages");
  const visits = website ? await count("select coalesce(sum(total), 0) as n from visits where day > current_date - 30") : 0;
  const drafts = website ? await count("select (select count(*) from content where draft is not null) + (select count(*) from articles where draft is not null and (live is null or draft <> live)) as n") : 0;
  const activity = await query<{ at: Date; action: string; name: string | null }>(`select a.at, a.action, u.name from activity a left join users u on u.id = a.user_id ${user.role === "admin" ? "" : "where a.user_id = $1"} order by a.id desc limit 8`, user.role === "admin" ? [] : [user.id]);

  // What is still to do before the site is ready. It disappears when all is done.
  let setup: [done: boolean, label: string, href: string][] = [];
  if (user.role === "admin") {
    const [mail, list, everyTeam] = await Promise.all([mailSettings().catch(() => null), contacts(), teams()]);
    setup = [
      [Boolean(mail), "Set the email server", "/admin/email"],
      [Boolean(list.test) || list.launched, "Enter the test address that receives all mail until launch", "/admin/teams"],
      [everyTeam.every((t) => list.teams[t.id]?.email), "Give every team its own email address", "/admin/teams"],
      [(await count("select count(*) as n from users where role = 'admin'")) > 1, "Invite a second administrator", "/admin/people"],
    ];
  }
  const todo = setup.filter(([done]) => !done);

  return (
    <>
      <h1>Good day, {user.name.split(" ")[0]}</h1>
      <div className="stats">
        <Link className="stat" href="/admin/enquiries?status=new"><strong>{fresh}</strong><span>New enquiries</span></Link>
        <Link className="stat" href="/admin/enquiries?sort=oldest"><strong>{waiting}</strong><span>Unanswered for more than two days</span></Link>
        <Link className="stat" href="/admin/enquiries?kind=cv"><strong>{cvs}</strong><span>CVs this week</span></Link>
        {website ? (
          <>
            <div className="stat"><strong>{visits}</strong><span>Page views in 30 days</span></div>
            <Link className="stat" href="/admin/news"><strong>{drafts}</strong><span>Drafts waiting</span></Link>
          </>
        ) : null}
      </div>

      {todo.length ? (
        <section className="card">
          <h2>Finish setting up</h2>
          <ul className="plain-list">
            {setup.map(([done, label, href]) => (
              <li key={label}>
                <span>{done ? "✓ " : "○ "}{done ? <s className="muted">{label}</s> : <Link href={href}>{label}</Link>}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="card">
        <h2>Latest activity</h2>
        {activity.length ? (
          <ul className="plain-list">
            {activity.map((a, i) => (
              <li key={i}>
                <span>{a.action}</span>
                <span className="muted">{[a.name, a.at.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })].filter(Boolean).join(" · ")}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">Nothing yet.</p>
        )}
      </section>
      {website ? <p><Link href="/admin/visitors">See visitor figures →</Link></p> : null}
    </>
  );
}
