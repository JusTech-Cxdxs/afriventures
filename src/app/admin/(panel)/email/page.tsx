import { ActionForm } from "@/components/admin/ActionForm";
import { requireUser } from "@/server/auth";
import { type MailSettings, readSetting, reply } from "@/server/settings";
import { saveMail, testMail } from "../actions";

export const metadata = { title: "Email" };

export default async function Email() {
  await requireUser("admin");
  const mail = await readSetting<MailSettings>("mail");
  const auto = await reply();
  return (
    <>
      <h1>Email</h1>
      <ActionForm action={saveMail} submit="Save">
        <div className="row">
          <label>Mail server (SMTP)<input name="host" defaultValue={mail?.host} placeholder="smtp.example.com" required /></label>
          <label>Port<input name="port" type="number" defaultValue={mail?.port ?? 587} required /></label>
          <label>User name<input name="user" autoComplete="off" defaultValue={mail?.user} /></label>
          <label>Password<input name="password" type="password" autoComplete="new-password" placeholder={mail?.password ? "Saved. Leave empty to keep it." : ""} /></label>
        </div>
        <label className="check"><input name="secure" type="checkbox" defaultChecked={mail?.secure} />Encrypt from the start (port 465)</label>
        <label>Sender<input name="from" defaultValue={mail?.from} placeholder="Afri Ventures <website@example.com>" required /></label>
        <h2>Automatic reply to the visitor</h2>
        <p className="muted">{"{name}"} and {"{team}"} are filled in for you.</p>
        <label>Subject<input name="subject" defaultValue={auto.subject} required /></label>
        <label>Words<textarea name="text" defaultValue={auto.text} required /></label>
      </ActionForm>
      <ActionForm action={testMail} submit="Send test email">
        <p>Sends a short message to your own address with the saved settings.</p>
      </ActionForm>
    </>
  );
}
