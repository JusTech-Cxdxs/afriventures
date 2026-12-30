import { ActionForm } from "@/components/admin/ActionForm";
import { Empty } from "@/components/admin/Empty";
import Link from "next/link";
import { EmailDesign } from "@/components/admin/EmailDesigns";
import { EMAILS, type Strip, STRIPS } from "@/lib/email";
import { sample } from "@/lib/email-sample";
import { company, emailSettings, wordsFor, stripNow } from "@/server/emails";
import { requireUser } from "@/server/auth";
import { query } from "@/server/db";
import { type MailSettings, readSetting } from "@/server/settings";
import { resendMail, saveMail, testMail } from "../actions";

export const metadata = { title: "Email" };

export default async function Email({ searchParams }: { searchParams: Promise<{ tab?: string; t?: string }> }) {
  const me = await requireUser("email");
  const { tab = "", t = "" } = await searchParams;
  const tabs = (
    <nav className="tabs" aria-label="Email">
      <Link href="/admin/email" aria-current={tab !== "server" ? "page" : undefined}>Emails the website sends</Link>
      <Link href="/admin/email?tab=server" aria-current={tab === "server" ? "page" : undefined}>Mail server and log</Link>
    </nav>
  );
  if (tab !== "server") {
    const chosen = EMAILS.find((e) => e.kind === t) ?? EMAILS[0];
    const saved = await emailSettings();
    const strips: Record<string, Strip> = Object.fromEntries(STRIPS.map((x) => [x.id, stripNow(x, saved)]));
    return (
      <>
        <h1>Email</h1>
        {tabs}
        <nav className="chips" aria-label="Which email">
          {EMAILS.map((e) => (
            <Link key={e.kind} href={`/admin/email?t=${e.kind}`} aria-current={e.kind === chosen.kind ? "page" : undefined}>{e.title}</Link>
          ))}
        </nav>
        <EmailDesign key={chosen.kind} kind={chosen.kind} words={await wordsFor(chosen.kind)} strips={strips} company={await company(sample(chosen.kind, "").country)} me={me.email} />
      </>
    );
  }
  const mail = await readSetting<MailSettings>("mail");
  const [, sender = "", address = mail?.from ?? ""] = mail?.from.match(/^"?([^"<]*)"?\s*<(.+)>$/) ?? [];
  const log = await query<{ id: number; at: Date; recipient: string; subject: string; error: string; again: boolean }>("select id, at, recipient, subject, error, message ->> 'text' <> '' as again from mail_log order by id desc limit 50");
  return (
    <>
      <h1>Email</h1>
      {tabs}
      <p>The mail account the website sends from. Messages to visitors and to your teams go through it.</p>

      <ActionForm action={saveMail} submit="Save" guard>
        <div className="row">
          <label>Mail server (SMTP)<input name="host" defaultValue={mail?.host} placeholder="smtp.example.com" required /></label>
          <label>Port<input name="port" type="number" defaultValue={mail?.port ?? 587} required /></label>
          <label>Security
            <select name="security" defaultValue={mail?.secure ? "ssl" : "starttls"}>
              <option value="starttls">STARTTLS (usually port 587)</option>
              <option value="ssl">SSL / TLS (usually port 465)</option>
            </select>
          </label>
          <label>User name<input name="user" autoComplete="off" defaultValue={mail?.user} /></label>
          <label>Password<input name="password" type="password" autoComplete="new-password" placeholder={mail?.password ? "Saved. Leave empty to keep it." : ""} /></label>
          <label>Sender name<input name="sender" defaultValue={sender.trim()} placeholder="Afri Ventures" /></label>
          <label>Sender address<input name="from" type="email" defaultValue={address} placeholder="website@example.com" required /></label>
        </div>
        <details>
          <summary>Which settings for Microsoft 365, Google Workspace or cPanel?</summary>
          <ul className="plain-list">
            <li><span><strong>Microsoft 365:</strong> smtp.office365.com, port 587, STARTTLS. The user name is the full address. “Authenticated SMTP” must be switched on for that mailbox.</span></li>
            <li><span><strong>Google Workspace:</strong> smtp.gmail.com, port 587, STARTTLS. Use an app password (Google account → Security → App passwords), not the ordinary one.</span></li>
            <li><span><strong>cPanel mail:</strong> usually mail.yourdomain.com, port 465, SSL / TLS. The user name is the full address. cPanel shows these under “Email accounts → Connect devices”.</span></li>
          </ul>
        </details>
      </ActionForm>

      <ActionForm action={testMail} submit="Send test email">
        <label>Send a test to<input name="to" type="email" defaultValue={me.email} required /></label>
      </ActionForm>

      <h2>Recent messages</h2>
      {log.length ? (
        <div className="table">
          <table>
            <thead>
              <tr><th>To</th><th>Subject</th><th>When</th><th>Result</th><th>Send again</th></tr>
            </thead>
            <tbody>
              {log.map((m) => (
                <tr key={m.id}>
                  <th scope="row">{m.recipient || "—"}</th>
                  <td data-label="Subject">{m.subject}</td>
                  <td data-label="When">{m.at.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</td>
                  <td data-label="Result">{m.error ? <><span className="tag">failed</span> <span className="muted">{m.error}</span></> : <span className="tag">sent</span>}</td>
                  <td>
                    {m.again ? (
                      <ActionForm action={resendMail} submit="Send again" className="actions" quiet>
                        <input type="hidden" name="id" value={m.id} />
                      </ActionForm>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty icon="mail" title="Nothing sent yet">Sent and failed messages appear here.</Empty>
      )}
    </>
  );
}
