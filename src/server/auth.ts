import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { query } from "./db";
import { fingerprint, newToken } from "./secret";

const COOKIE = "av_session";
const HOURS = 12;

export type User = { id: number; name: string; email: string; role: "admin" | "editor"; team: string };

export async function signIn(userId: number) {
  const token = newToken();
  await query("delete from sessions where expires_at < now()");
  await query("insert into sessions (token, user_id, expires_at) values ($1, $2, now() + make_interval(hours => $3))", [fingerprint(token), userId, HOURS]);
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.SITE_URL?.startsWith("https:") ?? false, path: "/", maxAge: HOURS * 3600 });
}

export async function signOut() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await query("delete from sessions where token = $1", [fingerprint(token)]);
  jar.delete(COOKIE);
}

export const currentUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const [user] = await query<User>("select u.id, u.name, u.email, u.role, u.team from sessions s join users u on u.id = s.user_id where s.token = $1 and s.expires_at > now()", [fingerprint(token)]);
  return user ?? null;
});

/** For every admin page and action: the signed-in user, or away to the sign-in page. */
export async function requireUser(role?: "admin") {
  const user = await currentUser();
  if (!user) redirect("/admin/sign-in");
  if (role && user.role !== role) redirect("/admin");
  return user;
}

export const log = (user: { id: number } | null, action: string) => query("insert into activity (user_id, action) values ($1, $2)", [user?.id ?? null, action]);
