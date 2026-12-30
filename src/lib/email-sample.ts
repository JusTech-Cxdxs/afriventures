import type { EmailKind, Letter } from "./email";

type Parts = Omit<Letter, "words" | "company" | "site" | "staff" | "reason" | "strip"> & { business?: string; part?: string; country?: string };

/** Made-up details for the previews and the test sends: no real person. */
export function sample(kind: EmailKind, site: string): Parts {
  const values = { name: "Ada Example", reference: "AV-2026-0148", team: "Mobility", count: "3" };
  const message = "We would like a quotation for two pickups for our farm in Ogun State.";
  const all: Record<EmailKind, Parts> = {
    received: { values, side: "Mobility Solutions", business: "mobility", country: "Nigeria", reference: values.reference, details: [["About", "Buy or distribute"], ["Business", "Mobility Solutions"], ["Your message", message]], link: `${site}/mobility-solutions` },
    partnership: { values: { ...values, reference: "AV-2026-0149" }, side: "Partnerships", reference: "AV-2026-0149", details: [["Company", "Example Foods Ltd"], ["Country", "Ghana"], ["Business", "Agro Processing"]], link: `${site}/about` },
    cv: { values, side: "Careers", details: [["Position", "Agronomist"], ["File", "Ada-Example-CV.pdf"], ["Received", "30 December 2026"]], link: `${site}/careers` },
    notice: { values, side: "Mobility Solutions", tone: "notice", details: [["Kind", "Buy or distribute"], ["Email", "ada@example.com"], ["Phone", "+234 800 000 0000"], ["Country", "Nigeria"], ["Reference", values.reference]], quote: message, link: `${site}/admin/enquiries` },
    reply: { values, side: "Mobility Solutions", business: "mobility", country: "Nigeria", body: "Dear Ada,\n\nThank you for your interest. This is where the words written by your colleague in the admin appear, exactly as typed, with paragraphs and links.\n\nKind regards,\nName of the colleague\nAfri Ventures", quote: `You wrote: ${message}` },
    invite: { values, side: "Staff", tone: "notice", details: [["Role", "Editor"], ["Team", "Agro Processing"]], link: `${site}/admin/sign-in` },
    password: { values, side: "Staff", tone: "notice", link: `${site}/admin/sign-in` },
    reminder: { values, side: "Staff", tone: "urgent", details: [["AV-2026-0141", "Musa Example, Agro Inputs, 3 days"], ["AV-2026-0144", "Example Foods Ltd, Partnerships, 2 days"], ["AV-2026-0145", "Efua Example, Careers, 2 days"]], link: `${site}/admin/enquiries` },
    test: { values, side: "Staff", tone: "notice", link: site },
  };
  return all[kind];
}
