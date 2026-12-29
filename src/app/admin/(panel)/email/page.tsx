import { ActionForm } from "@/components/admin/ActionForm";
import { Empty } from "@/components/admin/Empty";
import { Template } from "@/components/admin/Template";
import { requireUser } from "@/server/auth";
import { query } from "@/server/db";
import { type MailSettings, readSetting, template } from "@/server/settings";
import { siteUrl } from "@/lib/site-url";
import { resendMail, saveMail, testMail } from "../actions";

export const metadata = { title: "Email (SMTP)" };

export default async function Email() {
  const me = await requireUser("email");
  const mail = await readSetting<MailSettings>("mail");
  const [, sender = "", address = mail?.from ?? ""] = mail?.from.match(/^"?([^"<]*)"?\s*<(.+)>$/) ?? [];
  const log = await query<{ id: number; at: Date; recipient: string; subject: string; error: string; again: boolean }>("select id, at, recipient, subject, error, message ->> 'text' <> '' as again from mail_log order by id desc limit 50");
  return (
    <>
      <h1>Email (SMTP)</h1>
      <p>The mail account the website sends from. Messages to visitors and to your teams go through it.</p>

      <ActionForm key={JSON.stringify([mail?.host, mail?.port, mail?.user, mail?.from])} action={saveMail} submit="Save" guard>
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

      <h2>Email designs</h2>
      <Template name="reply" title="The visitor’s automatic answer" words={await template("reply")} site={siteUrl()} />
      <Template name="notice" title="The team’s notice of a new enquiry" words={await template("notice")} site={siteUrl()} />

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
