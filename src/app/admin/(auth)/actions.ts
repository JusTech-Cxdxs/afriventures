"use server";
import { redirect } from "next/navigation";
import type { Result } from "@/components/admin/ActionForm";
import { log, pendingUser, signIn, signOut } from "@/server/auth";
import { query } from "@/server/db";
import { allow, visitor } from "@/server/limit";
import { send } from "@/server/mail";
import { fingerprint, hashPassword, newToken, samePassword, unseal } from "@/server/secret";
import { fits } from "@/server/totp";

const field = (data: FormData, name: string) => String(data.get(name) ?? "").trim();
const WEAK = "Choose a password of at least 12 characters.";
const BUSY = "Too many attempts. Wait fifteen minutes and try again.";

export async function enter(_: Result, data: FormData): Promise<Result> {
  const email = field(data, "email").toLowerCase();
  // Two limits: one for each visitor, and one for each account however many addresses try it.
  if (!(await allow("sign-in", `${await visitor()} ${email}`, 8, 15)) || !(await allow("account", email, 30, 60))) return { error: BUSY };
  const [user] = await query<{ id: number; password: string; totp_on: boolean }>("select id, password, totp_on from users where email = $1", [email]);
  if (!user || !(await samePassword(String(data.get("password") ?? ""), user.password))) return { error: "That email and password do not match." };
  const keep = data.get("remember") === "on";
  await signIn(user.id, user.totp_on, keep);
  if (user.totp_on) redirect(keep ? "/admin/code?keep=1" : "/admin/code");
  await log(user, "Signed in");
  redirect("/admin");
}

/** The second step: the code from the authenticator app. */
export async function enterCode(_: Result, data: FormData): Promise<Result> {
  const user = await pendingUser();
  if (!user) redirect("/admin/sign-in");
  if (!(await allow("code", String(user.id), 8, 15))) return { error: BUSY };
  const [{ totp }] = await query<{ totp: string }>("select totp from users where id = $1", [user.id]);
  if (!fits(unseal(totp), field(data, "code"))) return { error: "That code is not right. Codes change every half minute." };
  await signOut();
  await signIn(user.id, false, data.get("remember") === "on");
  await log(user, "Signed in");
  redirect("/admin");
}

/** Creates the first account. Works only while there is none, and only with the server's setup code. */
export async function setUp(_: Result, data: FormData): Promise<Result> {
  if (!(await allow("setup", await visitor(), 8, 15))) return { error: BUSY };
  const code = process.env.SETUP_TOKEN;
  if (!code || code.length < 12) return { error: "SETUP_TOKEN is not set on the server." };
  if (fingerprint(field(data, "code")) !== fingerprint(code)) return { error: "That setup code is not right." };
  const password = String(data.get("password") ?? "");
  if (password.length < 12) return { error: WEAK };
  const [user] = await query<{ id: number }>(
    "insert into users (name, email, password, role) select $1, $2, $3, 'admin' where not exists (select 1 from users) returning id",
    [field(data, "name"), field(data, "email").toLowerCase(), await hashPassword(password)],
  );
  if (!user) return { error: "An account already exists. Sign in instead." };
  await signIn(user.id);
  redirect("/admin");
}

export async function forgot(_: Result, data: FormData): Promise<Result> {
  // The same answer whether or not the address has an account.
  const answer = { ok: "If that address has an account, a link to choose a new password is on its way." };
  const email = field(data, "email").toLowerCase();
  if (!(await allow("forgot", `${await visitor()} ${email}`, 4, 60))) return answer;
  const [user] = await query<{ id: number }>("select id from users where email = $1", [email]);
  if (!user) return answer;
  const token = newToken();
  await query("delete from resets where user_id = $1 or expires_at < now()", [user.id]);
  await query("insert into resets (token, user_id, expires_at) values ($1, $2, now() + interval '1 hour')", [fingerprint(token), user.id]);
  try {
    // The link is built from the site's own set address, never from what the request claims.
    await send({ to: email, subject: "Choose a new password", text: `Open this link within one hour to choose a new password:\n\n${process.env.SITE_URL}/admin/reset?key=${token}\n\nIf you did not ask for it, ignore this email.` }, undefined, true);
  } catch (error) {
    console.error("The password email was not sent:", (error as Error).message);
  }
  return answer;
}

export async function reset(_: Result, data: FormData): Promise<Result> {
  const password = String(data.get("password") ?? "");
  if (password.length < 12) return { error: WEAK };
  const [found] = await query<{ user_id: number }>("delete from resets where token = $1 and expires_at > now() returning user_id", [fingerprint(field(data, "key"))]);
  if (!found) return { error: "This link has expired. Ask for a new one." };
  await query("update users set password = $1 where id = $2", [await hashPassword(password), found.user_id]);
  await query("delete from sessions where user_id = $1", [found.user_id]);
  // With two steps on, the new password alone does not open the account.
  const [{ totp_on }] = await query<{ totp_on: boolean }>("select totp_on from users where id = $1", [found.user_id]);
  await signIn(found.user_id, totp_on);
  redirect(totp_on ? "/admin/code" : "/admin");
}
