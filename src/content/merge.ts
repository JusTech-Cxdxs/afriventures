/** Saved content over the site's own: fields added to the site since the save still appear. */
export function merge<T>(base: T, saved: unknown): T {
  if (saved === undefined || saved === null) return base;
  const plain = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
  if (!plain(base) || !plain(saved)) return saved as T;
  const out: Record<string, unknown> = { ...base };
  // A field the site no longer has is left behind, so that an old save can still be opened and published.
  for (const [key, value] of Object.entries(saved)) if (key in base) out[key] = merge((base as Record<string, unknown>)[key], value);
  return out as T;
}
