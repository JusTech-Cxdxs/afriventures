/** The website's own address, used in links that other services read. */
export function siteUrl() {
  const set = process.env.SITE_URL ?? (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "");
  return set.replace(/\/$/, "") || "http://localhost:3000";
}
