import type { SiteContent } from "./types";

// Partner logos and certification marks, used as supplied. Each can be hidden in the admin.
export const logos: SiteContent["logos"] = {
  partners: [
    { name: "Isuzu", src: "/logos/isuzu.png", href: "", hidden: false },
    { name: "Foton", src: "/logos/foton.png", href: "", hidden: false },
    { name: "Soueast", src: "/logos/soueast.png", href: "", hidden: false },
    { name: "BAIC", src: "/logos/baic.png", href: "", hidden: false },
    { name: "Arcfox", src: "/logos/arcfox.png", href: "", hidden: false },
    { name: "Sinotruk", src: "/logos/sinotruk.png", href: "", hidden: false },
    { name: "Tata", src: "/logos/tata.png", href: "", hidden: false },
    { name: "Mitsubishi", src: "/logos/mitsubishi.png", href: "", hidden: false },
    { name: "Mahindra", src: "/logos/mahindra.png", href: "", hidden: false },
    { name: "Hero", src: "/logos/hero.png", href: "", hidden: false },
    { name: "CFAO", src: "/logos/cfao.png", href: "", hidden: false },
    { name: "Bridgestone", src: "/logos/bridgestone.png", href: "", hidden: false },
    { name: "Firestone", src: "/logos/firestone.png", href: "", hidden: false },
    { name: "Bosch", src: "/logos/bosch.png", href: "", hidden: false },
    { name: "NGK", src: "/logos/ngk.png", href: "", hidden: false },
    { name: "KYB", src: "/logos/kyb.png", href: "", hidden: false },
    { name: "Marsh", src: "/logos/marsh.png", href: "", hidden: false },
  ],
  certifications: [
    { name: "BRCGS Food Safety", note: "AA+ certified", mark: "/logos/certifications/brcgs.png", href: "", hidden: false },
    { name: "Halal", note: "Certified", mark: "/logos/certifications/halal.png", href: "", hidden: false },
    { name: "Sedex", note: "4-pillar audit", mark: "/logos/certifications/sedex.png", href: "", hidden: false },
    { name: "FDA Food Safety Modernization Act", note: "Compliance", mark: "", href: "", hidden: false },
    { name: "Ecocert Organic Standard", note: "For export to Great Britain and the European Union. Certificate dated March 2024.", mark: "/logos/certifications/ecocert.png", href: "", hidden: false },
    { name: "USDA National Organic Program", note: "Certificate dated March 2024.", mark: "/logos/certifications/usda-organic.png", href: "", hidden: false },
  ],
  community: [
    { name: "Rotary", src: "/logos/community/rotary.png", href: "", hidden: false },
  ],
};
