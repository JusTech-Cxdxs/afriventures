/** What a visitor can write about. The words shown are content; these names are stored. */
export const KINDS = ["buy", "supply", "partnership", "cv", "press", "other"] as const;
export type Kind = (typeof KINDS)[number];

export const BUSINESSES = ["agro-inputs", "agro-processing", "agro-commodities", "mobility", "other-ventures"];

/** The team that answers a kind of enquiry about a business (empty: the group as a whole). */
export function teamFor(kind: Kind, business: string) {
  if (kind === "cv") return "careers";
  if (kind === "press") return "media";
  if (kind === "partnership") return "partner";
  if (kind === "supply") return "supplier";
  return business || "customer";
}

/** A link to /contact#team chooses the matching kind and business. */
export function fromTeam(team: string): { kind: Kind; business: string } {
  const kind: Kind = team === "careers" ? "cv" : team === "media" ? "press" : team === "partner" ? "partnership" : team === "supplier" ? "supply" : "buy";
  return { kind, business: BUSINESSES.includes(team) ? team : "" };
}

/** The parts of Other Ventures a visitor can choose: each has its own foot on the emails. */
export const PARTS = ["industrial-chemicals", "healthcare", "captive-insurance", "joint-ventures"];
