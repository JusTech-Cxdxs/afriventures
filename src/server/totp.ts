import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

// The one-time codes of authenticator apps (RFC 6238): six digits, a new one every thirty seconds.
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function newSecret() {
  let bits = "";
  for (const byte of randomBytes(20)) bits += byte.toString(2).padStart(8, "0");
  return bits.match(/.{5}/g)!.map((five) => LETTERS[parseInt(five, 2)]).join("");
}

function bytes(secret: string) {
  const bits = [...secret].map((c) => LETTERS.indexOf(c).toString(2).padStart(5, "0")).join("");
  return Buffer.from((bits.match(/.{8}/g) ?? []).map((eight) => parseInt(eight, 2)));
}

export function code(secret: string, step = Math.floor(Date.now() / 30000)) {
  const count = Buffer.alloc(8);
  count.writeBigUInt64BE(BigInt(step));
  const hash = createHmac("sha1", bytes(secret)).update(count).digest();
  const at = hash[hash.length - 1] & 15;
  return String((hash.readUInt32BE(at) & 0x7fffffff) % 1_000_000).padStart(6, "0");
}

/** The code now, or the one just before or after, for clocks that differ a little. */
export function fits(secret: string, typed: string) {
  const given = Buffer.from(typed.replace(/\D/g, "").padStart(6, "0").slice(0, 6));
  const now = Math.floor(Date.now() / 30000);
  return [-1, 0, 1].some((d) => timingSafeEqual(Buffer.from(code(secret, now + d)), given));
}

export const appLink = (secret: string, email: string) => `otpauth://totp/${encodeURIComponent(`Afri Ventures:${email}`)}?secret=${secret}&issuer=${encodeURIComponent("Afri Ventures")}`;
