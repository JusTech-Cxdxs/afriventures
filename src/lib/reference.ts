/** The number people quote: AV, the year the enquiry came, and its own number. */
export const reference = (id: number | string, when: Date | string = new Date()) => `AV-${new Date(when).getFullYear()}-${String(id).padStart(4, "0")}`;

/** The enquiry's own number out of anything a person types: "AV-2026-0148", "av 148" or "148". */
export const referenceId = (typed: string) => Number(/^\s*(?:av[-\s]?(?:20\d\d[-\s])?)?0*(\d{1,9})\s*$/i.exec(typed)?.[1] ?? 0);
