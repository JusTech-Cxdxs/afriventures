// Reading and writing one part of a section of content.

export type Path = (string | number)[];
type Box = Record<string | number, unknown>;

export function getAt(value: unknown, path: Path, pick?: string[]): unknown {
  const found = path.reduce<unknown>((v, k) => (v as Box | undefined)?.[k], value);
  return pick ? Object.fromEntries(pick.filter((k) => (found as Box)?.[k] !== undefined).map((k) => [k, (found as Box)[k]])) : found;
}

/** A copy of `value` with the part at `path` replaced; with `pick`, only those fields of it. */
export function setAt(value: unknown, path: Path, next: unknown, pick?: string[]): unknown {
  if (!path.length) {
    if (!pick) return next;
    const out = { ...(value as Box) };
    for (const key of pick) {
      if ((next as Box)[key] === undefined) delete out[key];
      else out[key] = (next as Box)[key];
    }
    return out;
  }
  const [key, ...rest] = path;
  const copy = (Array.isArray(value) ? [...value] : { ...(value as Box) }) as Box;
  copy[key] = setAt(copy[key], rest, next, pick);
  return copy;
}
