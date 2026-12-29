import "server-only";
import nodemailer from "nodemailer";
import { unseal } from "./secret";
import { type MailSettings, readSetting } from "./settings";

/** The mail server set in the admin, or else the one in the server's settings. */
export async function mailSettings(): Promise<MailSettings | null> {
  const saved = await readSetting<MailSettings>("mail");
  if (saved?.host) return { ...saved, password: saved.password ? unseal(saved.password) : "" };
  const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS, SMTP_FROM } = process.env;
  return SMTP_HOST ? { host: SMTP_HOST, port: Number(SMTP_PORT) || 587, secure: SMTP_SECURE === "true", user: SMTP_USER ?? "", password: SMTP_PASS ?? "", from: SMTP_FROM || SMTP_USER || "" } : null;
}

export async function send(message: { to: string; subject: string; text: string; replyTo?: string; attachments?: { filename: string; content: Buffer }[] }) {
  const settings = await mailSettings();
  if (!settings) throw new Error("No mail server is set yet");
  const { host, port, secure, user, password, from } = settings;
  const transport = nodemailer.createTransport({ host, port, secure, auth: user ? { user, pass: password } : undefined, connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 20000 });
  await transport.sendMail({ from, ...message });
}
