import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { type Area, can, type Role } from "@/lib/roles";
import { query } from "./db";
import { fingerprint, newToken } from "./secret";

const COOKIE = "av_session";
const HOURS = 12;
const KEPT_DAYS = 30;

export type User = { id: number; name: string; email: string; role: Role; team: string };

/** `pending`: the password was right, and the code from the authenticator app is still to come. */
/** `keep`: "Keep me signed in on this device". Without it the cookie goes when the browser closes. */
export async function signIn(userId: number, pending = false, keep = false) {
  const token = newToken();
  const minutes = pending ? 10 : keep ? KEPT_DAYS * 24 * 60 : HOURS * 60;
  await query("delete from sessions where expires_at < now()");
  await query("insert into sessions (token, user_id, expires_at, pending) values ($1, $2, now() + make_interval(mins => $3), $4)", [fingerprint(token), userId, minutes, pending]);
  if (!pending) await query("update users set last_sign_in = now() where id = $1", [userId]);
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.SITE_URL?.startsWith("https:") ?? false, path: "/", ...(keep || pending ? { maxAge: minutes * 60 } : {}) });
}

export async function signOut() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await query("delete from sessions where token = $1", [fingerprint(token)]);
  jar.delete(COOKIE);
}

async function sessionUser(pending: boolean) {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const [user] = await query<User>("select u.id, u.name, u.email, u.role, u.team from sessions s join users u on u.id = s.user_id where s.token = $1 and s.expires_at > now() and s.pending = $2", [fingerprint(token), pending]);
  return user ?? null;
}

export const currentUser = cache(() => sessionUser(false));
export const pendingUser = () => sessionUser(true);

/** For every admin page and action: the signed-in user, or away if they may not be there. */
export async function requireUser(area?: Area) {
  const user = await currentUser();
  if (!user) redirect("/admin/sign-in");
  if (area && !can(user, area)) redirect("/admin");
  return user;
}

export const log = (user: { id: number } | null, action: string) => query("insert into activity (user_id, action) values ($1, $2)", [user?.id ?? null, action]);
