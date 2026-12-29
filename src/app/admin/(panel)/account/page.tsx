import QRCode from "qrcode";
import { ActionForm } from "@/components/admin/ActionForm";
import { requireUser } from "@/server/auth";
import { query } from "@/server/db";
import { unseal } from "@/server/secret";
import { appLink } from "@/server/totp";
import { changePassword, saveName, signOutEverywhere, twoStep } from "../actions";

export const metadata = { title: "My account" };

export default async function Account() {
  const me = await requireUser();
  const [{ totp, totp_on }] = await query<{ totp: string; totp_on: boolean }>("select totp, totp_on from users where id = $1", [me.id]);
  const secret = totp && !totp_on ? unseal(totp) : "";
  const picture = secret ? await QRCode.toString(appLink(secret, me.email), { type: "svg", margin: 1 }) : "";
  return (
    <>
      <h1>My account</h1>
      <p className="muted">{me.email}</p>
      <ActionForm action={saveName} submit="Save name">
        <label>Your name<input name="name" defaultValue={me.name} required /></label>
      </ActionForm>

      <ActionForm action={changePassword} submit="Change password">
        <h2>Password</h2>
        <div className="row">
          <label>Present password<input name="current" type="password" autoComplete="current-password" required /></label>
          <label>New password (12 characters or more)<input name="password" type="password" autoComplete="new-password" minLength={12} required /></label>
        </div>
      </ActionForm>

      {totp_on ? (
        <ActionForm action={twoStep} submit="Turn off">
          <h2>Sign-in in two steps is on</h2>
          <input type="hidden" name="what" value="stop" />
          <label>Your password<input name="password" type="password" autoComplete="current-password" required /></label>
        </ActionForm>
      ) : secret ? (
        <ActionForm action={twoStep} submit="Turn on">
          <h2>Sign-in in two steps</h2>
          <p>Scan this picture with an authenticator app (Google Authenticator, Microsoft Authenticator or similar), then type the code it shows.</p>
          <div style={{ width: "12rem", background: "#fff", borderRadius: "0.6rem", overflow: "hidden" }} dangerouslySetInnerHTML={{ __html: picture }} />
          <p className="muted">Or type this key into the app: <code data-secret>{secret}</code></p>
          <input type="hidden" name="what" value="confirm" />
          <label>Code<input name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={8} required /></label>
        </ActionForm>
      ) : (
        <ActionForm action={twoStep} submit="Set it up">
          <h2>Sign-in in two steps</h2>
          <p>After your password, you also type a code from an app on your phone.</p>
          <input type="hidden" name="what" value="begin" />
        </ActionForm>
      )}

      <form action={signOutEverywhere} className="actions">
        <button type="submit" className="button quiet">Sign out on every device</button>
      </form>
    </>
  );
}
