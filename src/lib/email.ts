/**
 * The website's emails, from the design in material/email. One builder for sending and for the previews
 * in the admin, so what staff see is what arrives. Tables and inline styles, so that the letters hold in
 * Gmail, Outlook on Windows, Apple Mail and on phones, in light and dark, each with a plain-text part.
 * Everything that comes from a person is made safe here.
 */
export type EmailKind = "received" | "partnership" | "cv" | "notice" | "reply" | "invite" | "password" | "reminder" | "test";

/** The words staff can change. {name}, {reference}, {team} and {count} are filled in when it is sent. */
export type Words = { subject: string; label: string; heading: string; text: string; button: string; note: string };

export const EMAILS: { kind: EmailKind; title: string; staff: boolean; when: string; words: Words }[] = [
  { kind: "received", title: "Enquiry received", staff: false, when: "To a visitor, when their message arrives.", words: { subject: "We have your message ({reference})", label: "Message received", heading: "Thank you, {name}. We have your message.", text: "Our {team} team will read it and answer you by email.", button: "Visit our website", note: "" } },
  { kind: "partnership", title: "Partnership received", staff: false, when: "To a visitor who proposes a partnership.", words: { subject: "We have your proposal ({reference})", label: "Partnership enquiry", heading: "Thank you for thinking of us as a partner.", text: "Your proposal has reached the team that handles partnerships and joint ventures. They will answer you by email.", button: "About Afri Ventures", note: "" } },
  { kind: "cv", title: "CV received", staff: false, when: "To a person who sends a CV.", words: { subject: "Your CV has arrived ({reference})", label: "CV received", heading: "Thank you, {name}. Your CV has arrived.", text: "Our human resources team will read it. If your experience fits an opening, they will write to you.", button: "See our careers page", note: "We keep CVs only for the time stated in our privacy notice. You can ask us to delete yours at any time." } },
  { kind: "notice", title: "New enquiry for the team", staff: true, when: "To the team, for each new enquiry.", words: { subject: "New enquiry {reference}: {team}", label: "New enquiry", heading: "New enquiry from {name}", text: "", button: "Open in the admin", note: "Reply from the admin, or simply answer this email: it goes to the visitor." } },
  { kind: "reply", title: "Reply to a visitor", staff: false, when: "When a colleague answers an enquiry from the admin. Their words appear in the middle.", words: { subject: "About your enquiry ({reference})", label: "Reply to {reference}", heading: "About your enquiry", text: "", button: "", note: "" } },
  { kind: "invite", title: "Invitation", staff: true, when: "To a new person in the admin.", words: { subject: "Your invitation to the website admin", label: "Invitation", heading: "You are invited to the Afri Ventures website admin", text: "An administrator has made an account for you, {name}.", button: "Choose your password", note: "The link works for three days. If you did not expect it, ignore this email." } },
  { kind: "password", title: "New password", staff: true, when: "To a person who asks for a new password.", words: { subject: "Choose a new password", label: "Account security", heading: "Choose a new password", text: "Someone asked for a new password for your account. If it was you, use the button within one hour.", button: "Choose a new password", note: "If it was not you, ignore this email. Your password stays as it is." } },
  { kind: "reminder", title: "Daily reminder", staff: true, when: "Each morning, to a team with enquiries waiting over two days.", words: { subject: "{count} enquiries are waiting", label: "{count} enquiries are waiting", heading: "These enquiries need an answer", text: "", button: "Open the enquiries", note: "" } },
  { kind: "test", title: "Test email", staff: true, when: "Sent from the mail settings to see that sending works.", words: { subject: "Test email from your website", label: "Test", heading: "The mail settings work.", text: "This message came through the mail server set in the admin.", button: "Open the website", note: "" } },
];

export const LOGOS: { id: string; name: string }[] = [
  ["isuzu", "Isuzu"], ["foton", "Foton"], ["soueast", "Soueast"], ["baic", "BAIC"], ["arcfox", "Arcfox"], ["mitsubishi", "Mitsubishi Motors"], ["tata", "Tata"], ["sinotruk", "Sinotruk"], ["hero", "Hero"],
  ["mahindra", "Mahindra"], ["bridgestone", "Bridgestone"], ["firestone", "Firestone"], ["bosch", "Bosch"], ["ngk", "NGK"], ["kyb", "KYB"], ["cfao", "CFAO"], ["marsh", "Marsh"],
  ["brcgs", "BRCGS Food Safety"], ["halal", "Halal"], ["sedex", "Sedex"], ["ecocert", "Ecocert"], ["usda-organic", "USDA Organic"],
].map(([id, name]) => ({ id, name }));

/** A strip is either a row of logos or a line of words. */
export type Strip = { title: string; logos: string[]; text?: string };

/**
 * The foot of emails to visitors follows the business the email is about, and never mixes them.
 * `allowed` is the only logos staff can switch on for it. With none, it is words.
 */
export const STRIPS: { id: string; title: string; strip: Strip; allowed: string[] }[] = [
  { id: "mobility", title: "Mobility Solutions", strip: { title: "Vehicle and tyre brands", logos: ["isuzu", "foton", "soueast", "baic", "mitsubishi", "tata", "hero", "bridgestone"] }, allowed: ["isuzu", "foton", "soueast", "baic", "arcfox", "mitsubishi", "tata", "sinotruk", "hero", "bridgestone", "firestone", "bosch", "ngk", "kyb"] },
  { id: "agro-inputs", title: "Agro Inputs", strip: { title: "Partners and certificates", logos: ["mahindra", "ecocert", "usda-organic"] }, allowed: ["mahindra", "ecocert", "usda-organic"] },
  { id: "foods", title: "Agro Processing and Agro Commodities", strip: { title: "Certificates", logos: ["brcgs", "halal", "sedex"] }, allowed: ["brcgs", "halal", "sedex"] },
  { id: "joint-ventures", title: "Joint ventures", strip: { title: "Our partners", logos: ["cfao", "mitsubishi"] }, allowed: ["cfao", "mitsubishi"] },
  { id: "captive-insurance", title: "Captive insurance", strip: { title: "Our partner", logos: ["marsh"] }, allowed: ["marsh"] },
  { id: "healthcare", title: "Healthcare", strip: { title: "Healthcare", logos: [], text: "Affordable medicines, hospitals in Yola and Zaria, and care for women and children" }, allowed: [] },
  { id: "industrial-chemicals", title: "Industrial chemicals", strip: { title: "Industrial chemicals", logos: [], text: "Supplying foam, cosmetics, tanneries, refineries and paint" }, allowed: [] },
  { id: "neutral", title: "General enquiries, partnerships and CVs", strip: { title: "Our businesses", logos: [], text: "Agro Inputs \u00b7 Agro Processing \u00b7 Agro Commodities \u00b7 Mobility Solutions \u00b7 Other Ventures" }, allowed: [] },
];

/** The strips an email of a kind can carry. Staff emails have none. */
export function stripsFor(kind: EmailKind) {
  if (kind === "received" || kind === "reply") return STRIPS;
  return kind === "partnership" || kind === "cv" ? STRIPS.filter((s) => s.id === "neutral") : [];
}

/** Which strip an email of a kind, about a business (and a part of Other Ventures), carries. */
export function stripOf(kind: EmailKind, business = "", part = "") {
  const about = business === "agro-processing" || business === "agro-commodities" ? "foods" : business === "other-ventures" ? part : business;
  const all = stripsFor(kind);
  return all.find((s) => s.id === about) ?? all.find((s) => s.id === "neutral");
}

/** `foot` is the office of the country the email concerns. */
export type Company = { name: string; tagline: string; groupLine: string; foot: { name: string; line: string; email: string; whatsapp: string } };

export type Letter = {
  words: Words;
  staff: boolean;
  company: Company;
  /** The website's address, with no slash at the end. Logos are fetched from it. */
  site: string;
  values: Record<string, string>;
  /** Small label beside the logo, such as the business. */
  side: string;
  tone?: "success" | "notice" | "urgent";
  reference?: string;
  details?: [string, string][];
  /** Words a person typed, set apart. */
  quote?: string;
  /** A colleague's own words, as typed, with paragraphs and links. */
  body?: string;
  link?: string;
  strip?: Strip;
  reason: string;
  /** For previews: show the dark or the light form whatever the device prefers. */
  dark?: boolean;
};

export const fill = (text: string, values: Record<string, string>) => text.replace(/\{(\w+)\}/g, (all, key: string) => values[key] ?? all);
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const linked = (s: string) => esc(s).replace(/(https?:\/\/[^\s<]+?)([.,)]?(?=\s|$))/g, '<a href="$1" style="color:#1f7a3d">$1</a>$2').replace(/\r?\n/g, "<br>");

const F = "'Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif";
const [G, INK, BODY, MUTED, LINE, PAGE, SOFT] = ["#1f7a3d", "#0b2a1c", "#33473c", "#64756b", "#e1e9e4", "#eef3ef", "#f6faf7"];
const TONES = { success: ["#dcfce7", "#166534", "#16a34a"], notice: ["#e3f1ea", "#14532d", "#1f7a3d"], urgent: ["#fef3c7", "#92400e", "#d97706"] };
const TABLE = 'role="presentation" cellpadding="0" cellspacing="0" border="0"';
const PHONE = "@media(max-width:620px){.o{padding:12px 8px 28px!important}.px{padding-left:22px!important;padding-right:22px!important}.h{font-size:21px!important;line-height:28px!important}}";
const DARK = ".fl{color:#7fd99a!important}.pg{background:#0c1511!important}.c{background:#121e18!important;border-color:#24352c!important}.x{background:#0f1914!important;border-color:#24352c!important}.l{border-color:#24352c!important}.s,.h{color:#f1f5f3!important}.b{color:#cfd8d3!important}.m{color:#94a39b!important}.ok{background:#0f2e1d!important}.okt{color:#bbf7d0!important}.lh{background:#fff!important}";

const paragraph = (html: string) => `<p class="b" style="margin:0 0 16px;font:400 15px/1.65 ${F};color:${BODY};word-break:break-word">${html}</p>`;

function strip(s: Strip, site: string) {
  const logos = s.logos.map((id) => LOGOS.find((l) => l.id === id)).filter((l) => l !== undefined);
  const head = (space: number) => `<p class="m" style="margin:0 0 ${space}px;font:700 10.5px/1.4 ${F};letter-spacing:.16em;text-transform:uppercase;color:${MUTED}">${esc(s.title)}</p>`;
  const band = (inside: string) => `<tr><td class="x px" align="center" bgcolor="${SOFT}" style="padding:22px 28px 20px;background:${SOFT};border-top:1px solid ${LINE}">${inside}</td></tr>`;
  if (!logos.length) return s.text ? band(`${head(6)}<p class="b" style="margin:0;font:600 13px/1.7 ${F};color:${BODY}">${esc(s.text)}</p>`) : "";
  const wide = Math.floor(100 / Math.min(4, logos.length));
  let rows = "";
  for (let i = 0; i < logos.length; i += 4)
    rows += `<tr>${logos.slice(i, i + 4).map((l) => `<td width="${wide}%" align="center" style="padding:4px"><img src="${site}/email/logos/${l.id}.png" width="100" alt="${esc(l.name)}" style="display:block;width:100%;max-width:118px;height:auto;margin:0 auto;border:1px solid ${LINE};border-radius:8px;background:#fff;font:700 12px ${F};color:${INK}"></td>`).join("")}${`<td width="${wide}%">&nbsp;</td>`.repeat(logos.length > 4 ? Math.max(0, i + 4 - logos.length) : 0)}</tr>`;
  return band(`${head(12)}<table ${TABLE} width="100%" style="max-width:500px">${rows}</table>`);
}

export function build(l: Letter): { subject: string; html: string; text: string } {
  const { values, company } = l;
  const site = l.site.replace(/\/$/, "");
  const say = (s: string) => fill(s, values).trim();
  const subject = say(l.words.subject).replace(/[\r\n]+/g, " ").slice(0, 200);
  const [label, heading, words, note, button] = [say(l.words.label), say(l.words.heading), say(l.words.text), say(l.words.note), say(l.words.button)];
  const details = (l.details ?? []).filter(([, v]) => v);
  const own = l.body?.trim() ?? "";
  const [bg, fg, dot] = TONES[l.tone ?? "success"];
  const { foot } = company;
  const whatsapp = foot.whatsapp.replace(/\D/g, "");

  let inside = "";
  if (words) inside += words.split(/\n{2,}/).map((p) => paragraph(linked(p))).join("");
  if (own) inside += own.split(/\n{2,}/).map((p) => paragraph(linked(p))).join("");
  if (l.reference)
    inside += `<table ${TABLE} width="100%" class="ok" style="margin:4px 0 22px;background:${TONES.success[0]};border-radius:12px"><tr><td class="okt" style="padding:16px 20px;font-family:${F};color:${TONES.success[1]}"><p style="margin:0 0 4px;font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase">Your reference</p><p style="margin:0;font-size:24px;line-height:1.25;font-weight:800">${esc(l.reference)}</p><p style="margin:6px 0 0;font-size:13px;line-height:1.5">Please mention it if you write to us again.</p></td></tr></table>`;
  if (details.length)
    inside += `<table ${TABLE} class="x" width="100%" bgcolor="${SOFT}" style="margin:4px 0 22px;border:1px solid ${LINE};border-radius:12px;background:${SOFT};border-collapse:separate">${details
      .map(([k, v], i) => {
        const top = i ? `border-top:1px solid ${LINE};` : "";
        return `<tr><td class="m l" valign="top" width="34%" style="padding:11px 12px 11px 16px;${top}font:400 13px/1.45 ${F};color:${MUTED}">${esc(k)}</td><td class="s l" valign="top" style="padding:11px 16px 11px 0;${top}font:600 14px/1.5 ${F};color:${INK};word-break:break-word">${linked(v)}</td></tr>`;
      })
      .join("")}</table>`;
  if (l.quote) inside += `<table ${TABLE} width="100%" style="margin:4px 0 22px"><tr><td class="b" style="padding:4px 0 4px 16px;border-left:4px solid ${G};font:400 15px/1.65 ${F};color:${BODY};word-break:break-word">${linked(l.quote)}</td></tr></table>`;
  if (button && l.link)
    inside += `<table ${TABLE} style="margin:6px 0 22px"><tr><td bgcolor="${G}" style="border-radius:999px;background:${G};mso-padding-alt:13px 28px"><a href="${esc(l.link)}" style="display:inline-block;padding:13px 28px;font:700 15px/20px ${F};color:#ffffff;text-decoration:none">${esc(button)}</a></td></tr></table>`;
  if (note) inside += `<p class="m" style="margin:0 0 14px;font:400 13px/1.55 ${F};color:${MUTED}">${linked(note)}</p>`;

  const css = l.dark === undefined ? `${PHONE}@media(prefers-color-scheme:dark){${DARK}}` : `${PHONE}${l.dark ? DARK : ""}`;
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark"><title>${esc(subject)}</title><style>${css}</style></head>
<body class="pg" style="margin:0;padding:0;background:${PAGE}"><table ${TABLE} class="pg" width="100%" bgcolor="${PAGE}" style="background:${PAGE}"><tr><td class="o pg" align="center" style="padding:32px 16px 40px">
<!--[if mso]><table ${TABLE} width="600"><tr><td><![endif]-->
<table ${TABLE} class="c" width="100%" bgcolor="#ffffff" style="max-width:600px;background:#ffffff;border:1px solid ${LINE};border-radius:16px;border-collapse:separate;overflow:hidden">
<tr><td height="5" bgcolor="${G}" style="height:5px;line-height:5px;font-size:0;background:${G};background:linear-gradient(90deg,#14532d,#1f7a3d 45%,#4caf50)">&nbsp;</td></tr>
<tr><td class="lh px" bgcolor="#ffffff" style="padding:24px 32px 20px;border-bottom:1px solid ${LINE};background:#ffffff"><table ${TABLE} width="100%"><tr><td><img src="${site}/email/logo.png" width="186" alt="${esc(company.name)}" style="display:block;border:0;max-width:100%;height:auto"></td><td align="right" style="font:600 12px/16px ${F};color:${MUTED}">${esc(l.side)}</td></tr></table></td></tr>
<tr><td class="px" style="padding:28px 32px 0"><span style="display:inline-block;padding:5px 12px;border-radius:999px;background:${bg};font:700 12px/16px ${F};color:${fg}"><span style="color:${dot}">&#9679;</span>&nbsp; ${esc(label)}</span></td></tr>
<tr><td class="px" style="padding:14px 32px 10px"><h1 class="h" style="margin:0 0 18px;font:700 23px/30px ${F};color:${INK};word-break:break-word">${esc(heading)}</h1>${inside}</td></tr>
${!l.staff && l.strip ? strip(l.strip, site) : ""}
</table>
<table ${TABLE} width="100%" style="max-width:600px"><tr><td class="px" align="center" style="padding:22px 32px 0;font:400 12px/1.65 ${F};color:${MUTED}"><p class="b" style="margin:0 0 2px;font-size:13px;font-weight:700;color:${BODY}">${esc(foot.name)}</p><p class="m" style="margin:0">${esc(company.tagline)} &middot; ${esc(company.groupLine)}</p>${foot.line ? `<p class="m" style="margin:8px 0 0">${esc(foot.line)}</p>` : ""}<p class="m" style="margin:0"><a class="fl" href="mailto:${esc(foot.email)}" style="color:${G};font-weight:600">${esc(foot.email)}</a>${whatsapp ? ` &nbsp;&middot;&nbsp; <a class="fl" href="https://wa.me/${whatsapp}" style="color:${G};font-weight:600">WhatsApp</a>` : ""}</p><p class="m" style="margin:12px 0 0;font-size:11px">${esc(l.reason)}</p></td></tr></table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table></body></html>`;

  const text = [
    heading,
    words,
    own,
    l.reference ? `Your reference: ${l.reference}` : "",
    details.map(([k, v]) => `${k}: ${v}`).join("\n"),
    l.quote ? l.quote.split("\n").map((x) => `> ${x}`).join("\n") : "",
    button && l.link ? `${button}: ${l.link}` : "",
    note,
    `--\n${[foot.name, `${company.tagline}. ${company.groupLine}.`, foot.line, foot.email, l.reason].filter(Boolean).join("\n")}`,
  ]
    .filter(Boolean)
    .join("\n\n");
  return { subject, html, text };
}

export const REASONS = {
  visitor: "You are receiving this because you contacted Afri Ventures.",
  cv: "You are receiving this because you sent your CV to Afri Ventures.",
  staff: "Sent to Afri Ventures staff. Who receives which email is set in the admin.",
};
