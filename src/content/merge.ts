/** Saved content over the site's own: fields added to the site since the save still appear. */
export function merge<T>(base: T, saved: unknown): T {
  if (saved === undefined || saved === null) return base;
  const plain = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
  // Entries that are a country (they have a code) keep fields added to the site since they were saved.
  if (Array.isArray(base) && Array.isArray(saved)) return saved.map((v) => (plain(v) && typeof v.code === "string" ? { ...(base.find((b) => plain(b) && b.code === v.code) ?? {}), ...v } : v)) as T;
  if (!plain(base) || !plain(saved)) return saved as T;
  const out: Record<string, unknown> = { ...base };
  // A field the site no longer has is left behind, so that an old save can still be opened and published.
  for (const [key, value] of Object.entries(saved)) if (key in base) out[key] = merge((base as Record<string, unknown>)[key], value);
  return out as T;
}
