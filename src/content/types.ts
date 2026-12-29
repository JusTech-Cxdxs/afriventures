/** The shape of every editable word on the site. One object of this shape exists per language. */

export type Link = { label: string; href: string };
export type Picture = { src: string; alt: string };

export type MenuGroup = {
  /** The heading above the group, e.g. "Agriculture" */
  family: string;
  title: string;
  href: string;
  sections: { title?: string; links: Link[] }[];
};

export type Country = {
  /** ISO 3166 code, matching the outline drawn on the map */
  code: string;
  name: string;
  /** The label on the corporate film's map, or what we know instead */
  role: "origin" | "market" | "insurance";
  /** Only facts from the approved content. Empty means: show the label and nothing else. */
  facts: string[];
};

export type Brand = {
  id: string;
  name: string;
  picture: Picture;
  /** A short silent film, shown only while it is on screen */
  film?: string;
  text: string;
  link: Link;
};

export type Section = {
  /** The anchor the menu links to */
  id: string;
  title: string;
  text?: string[];
  list?: { title: string; items: string[] };
  certificates?: { name: string; note: string }[];
  pictures?: Picture[];
  /** A link offered where there is little else to say yet */
  enquire?: Link;
};

export type BusinessPage = {
  slug: string;
  family: string;
  title: string;
  description: string;
  intro: string;
  picture: Picture;
  /** "cards" suits many short entries, such as the commodities */
  layout: "rows" | "cards";
  sections: Section[];
  where: { place: string; what: string }[];
  contact: { title: string; text: string; link: Link };
};

export type SiteContent = {
  brands: Brand[];
  businessPages: BusinessPage[];
  businessLabels: { onThisPage: string; where: string; others: string; certificates: string; email: string; pause: string; play: string; brands: string };
  search: { open: string; title: string; label: string; none: string; close: string; hint: string };
  company: { name: string; tagline: string; groupLine: string; email: string; description: string };
  film: { url: string; title: string; length: string; playLabel: string; poster: Picture };
  header: {
    about: Link;
    businesses: string;
    esg: Link;
    careers: Link;
    contact: Link;
    contactButton: Link;
    home: string;
    menu: string;
    close: string;
    skip: string;
    navigation: string;
  };
  menu: MenuGroup[];
  footer: {
    businessesHeading: string;
    companyHeading: string;
    contactHeading: string;
    businesses: Link[];
    company: Link[];
    privacy: Link;
    copyright: string;
  };
  home: {
    hero: { eyebrow: string; title: string; text: string; primary: Link; secondary: Link; picture: Picture; businesses: Link[] };
    figures: { value: string; label: string }[];
    businesses: {
      title: string;
      text: string;
      blocks: { id: string; title: string; lead?: string; text: string; links: Link[]; more: Link; picture: Picture }[];
    };
    brandStrip: { title: string; pause: string; play: string };
    partners: { title: string; names: string[] };
    map: {
      title: string;
      text: string;
      legend: Record<Country["role"], string>;
      choose: string;
      countries: Country[];
    };
    heritage: { eyebrow: string; title: string; text: string; more: Link };
    esg: {
      eyebrow: string;
      title: string;
      text: string;
      figure: { value: string; text: string };
      pillars: { title: string; points: string[] }[];
      picture: Picture;
      more: Link;
    };
    paths: { title: string; routes: { who: string; text: string; link: Link }[] };
    careers: { title: string; text: string; link: Link; picture: Picture };
  };
  notFound: { title: string; text: string; link: Link };
};
