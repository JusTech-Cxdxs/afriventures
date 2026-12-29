import "server-only";
import nodemailer from "nodemailer";
import { query } from "./db";
import { unseal } from "./secret";
import { type MailSettings, readSetting } from "./settings";

/** The mail server set in the admin, or else the one in the server's settings. */
export async function mailSettings(): Promise<MailSettings | null> {
  const saved = await readSetting<MailSettings>("mail");
  if (saved?.host) return { ...saved, password: saved.password ? unseal(saved.password) : "" };
  const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS, SMTP_FROM } = process.env;
  return SMTP_HOST ? { host: SMTP_HOST, port: Number(SMTP_PORT) || 587, secure: SMTP_SECURE === "true", user: SMTP_USER ?? "", password: SMTP_PASS ?? "", from: SMTP_FROM || SMTP_USER || "" } : null;
}

export type Message = { to: string; subject: string; text: string; html?: string; replyTo?: string; attachments?: { filename: string; content: Buffer; cid?: string }[] };

/** What a mail server said, in words a person can act on. */
export function explain(error: unknown): string {
  const e = error as Error & { code?: string; responseCode?: number };
  const said = e.message.slice(0, 200);
  if (e.message === "No mail server is set yet" || e.message === "no test address is set yet") return `${said}.`;
  if (e.code === "EAUTH" || e.responseCode === 535) return `The mail server refused the user name or password. Some providers need an “app password”. (${said})`;
  if (e.code === "EDNS" || /ENOTFOUND/.test(said)) return `No mail server was found under that name. Check the spelling of the server. (${said})`;
  if (e.code === "ECONNECTION" || e.code === "ETIMEDOUT" || e.code === "ESOCKET") {
    if (/wrong version number|ssl/i.test(said)) return `The security setting does not fit the port: use 587 with the box unticked, or 465 with it ticked. (${said})`;
    return `The mail server did not answer. Check the server name and the port. (${said})`;
  }
  if (e.responseCode && e.responseCode >= 550) return `The mail server would not send it. The sender address is probably not allowed for this account. (${said})`;
  return said;
}

async function deliver(message: Message) {
  const settings = await mailSettings();
  if (!settings) throw new Error("No mail server is set yet");
  if (!message.to) throw new Error("no test address is set yet");
  const { host, port, secure, user, password, from } = settings;
  const transport = nodemailer.createTransport({ host, port, secure, auth: user ? { user, pass: password } : undefined, connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 20000 });
  await transport.sendMail({ from, ...message });
}

/** Sends, and keeps a note of what was sent or why it was not. Attachments are not kept. */
export async function send(message: Message, enquiry?: number, secret = false) {
  // A message carrying a sign-in link is noted without its words.
  const kept = secret ? { text: "" } : { text: message.text, html: message.html, replyTo: message.replyTo };
  const note = (failed: string) => query("insert into mail_log (recipient, subject, message, enquiry_id, error) values ($1, $2, $3, $4, $5)", [message.to, message.subject, JSON.stringify(kept), enquiry ?? null, failed]);
  try {
    await deliver(message);
  } catch (error) {
    await note(explain(error));
    throw error;
  }
  await note("");
  await query("delete from mail_log where id <= (select max(id) from mail_log) - 500");
}
