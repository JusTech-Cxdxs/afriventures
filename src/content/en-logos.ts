import type { SiteContent } from "./types";

// Partner logos and certification marks, used as supplied. Each can be hidden in the admin.
export const logos: SiteContent["logos"] = {
  partners: [
    { id: "Isuzu", name: "Isuzu", src: "/logos/isuzu.png", href: "", hidden: false },
    { id: "Foton", name: "Foton", src: "/logos/foton.png", href: "", hidden: false },
    { id: "Soueast", name: "Soueast", src: "/logos/soueast.png", href: "", hidden: false },
    { id: "BAIC", name: "BAIC", src: "/logos/baic.png", href: "", hidden: false },
    { id: "Arcfox", name: "Arcfox", src: "/logos/arcfox.png", href: "", hidden: false },
    { id: "Sinotruk", name: "Sinotruk", src: "/logos/sinotruk.png", href: "", hidden: false },
    { id: "Tata", name: "Tata", src: "/logos/tata.png", href: "", hidden: false },
    { id: "Mitsubishi", name: "Mitsubishi", src: "/logos/mitsubishi.png", href: "", hidden: false },
    { id: "Mahindra", name: "Mahindra", src: "/logos/mahindra.png", href: "", hidden: false },
    { id: "Hero", name: "Hero", src: "/logos/hero.png", href: "", hidden: false },
    { id: "CFAO", name: "CFAO", src: "/logos/cfao.png", href: "", hidden: false },
    { id: "Bridgestone", name: "Bridgestone", src: "/logos/bridgestone.png", href: "", hidden: false },
    { id: "Firestone", name: "Firestone", src: "/logos/firestone.png", href: "", hidden: false },
    { id: "Bosch", name: "Bosch", src: "/logos/bosch.png", href: "", hidden: false },
    { id: "NGK", name: "NGK", src: "/logos/ngk.png", href: "", hidden: false },
    { id: "KYB", name: "KYB", src: "/logos/kyb.png", href: "", hidden: false },
    { id: "Marsh", name: "Marsh", src: "/logos/marsh.png", href: "", hidden: false },
  ],
  certifications: [
    { id: "BRCGS Food Safety", name: "BRCGS Food Safety", note: "AA+ certified", mark: "/logos/certifications/brcgs.png", href: "", hidden: false },
    { id: "Halal", name: "Halal", note: "Certified", mark: "/logos/certifications/halal.png", href: "", hidden: false },
    { id: "Sedex", name: "Sedex", note: "4-pillar audit", mark: "/logos/certifications/sedex.png", href: "", hidden: false },
    { id: "FDA Food Safety Modernization Act", name: "FDA Food Safety Modernization Act", note: "Compliance", mark: "", href: "", hidden: false },
    { id: "Ecocert Organic Standard", name: "Ecocert Organic Standard", note: "For export to Great Britain and the European Union. Certificate dated March 2024.", mark: "/logos/certifications/ecocert.png", href: "", hidden: false },
    { id: "USDA National Organic Program", name: "USDA National Organic Program", note: "Certificate dated March 2024.", mark: "/logos/certifications/usda-organic.png", href: "", hidden: false },
  ],
  community: [
    { id: "Rotary", name: "Rotary", src: "/logos/community/rotary.png", href: "", hidden: false },
  ],
};
