/** The shape of every editable word on the site. One object of this shape exists per language. */

export type Link = { label: string; href: string };
export type Picture = {
  src: string;
  alt: string;
  caption?: string;
  /** Which part to keep when a frame crops it, as CSS object-position */
  focus?: string;
  /** Never crop: signs or logos reach its edges */
  whole?: boolean;
};

export type SliderLabels = {
  carousel: string;
  previous: string;
  next: string;
  pause: string;
  play: string;
  /** e.g. "Slide {n} of {total}" */
  position: string;
  open: string;
  close: string;
};

export type MenuGroup = {
  /** The heading above the group, e.g. "Agriculture" */
  family: string;
  title: string;
  href: string;
  picture: Picture;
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

/** A short topic inside a section: half of a pair, or one card in a row. */
export type Item = {
  id: string;
  title: string;
  text?: string;
  pictures?: Picture[];
  link?: Link;
};

export type Section = {
  /** The anchor the menu links to */
  id: string;
  title: string;
  /**
   * split: words beside pictures. wide: pictures across the page. figure: a large number and its proof.
   * journey: numbered steps. cards: a sideways row. duo: two short topics together.
   * quiet: words alone. brands: the vehicle brands.
   */
  layout: "split" | "wide" | "figure" | "journey" | "cards" | "duo" | "quiet" | "brands";
  text?: string[];
  list?: { title: string; items: string[] };
  figure?: { value: string; text: string };
  certificates?: { name: string; note: string }[];
  steps?: { title: string; text: string }[];
  pictures?: Picture[];
  items?: Item[];
  link?: Link;
};

/** A page made of a heading, large pictures and sections: each business, About, ESG and Careers. */
export type ContentPage = {
  slug: string;
  /** The small line above the heading */
  family: string;
  title: string;
  description: string;
  intro: string;
  hero: Picture[];
  sections: Section[];
  where?: { place: string; what: string }[];
  contact: { title: string; text: string; link: Link };
};

export type LegalPage = { slug: string; title: string; description: string; updated: string; sections: { title: string; text: string[] }[] };

export type Article = { slug: string; title: string; date: string; summary: string; text: string[]; picture?: Picture };

export type SiteContent = {
  brands: Brand[];
  businessPages: ContentPage[];
  companyPages: ContentPage[];
  contactPage: {
    title: string;
    description: string;
    intro: string;
    action: string;
    picture: Picture;
    teams: { id: string; who: string; text: string }[];
  };
  legalPages: LegalPage[];
  news: {
    title: string;
    description: string;
    back: string;
    /** Newest first. While empty, News is not linked anywhere and its pages do not exist. */
    articles: Article[];
  };
  theme: { label: string; light: string; dark: string; system: string };
  cookies: { title: string; text: string; accept: string; reject: string; more: Link; settings: string };
  businessLabels: { onThisPage: string; where: string; others: string; certificates: string; email: string; gallery: string };
  slider: SliderLabels;
  search: { open: string; title: string; label: string; none: string; close: string; hint: string };
  company: { name: string; tagline: string; groupLine: string; email: string; website: string; description: string };
  film: { url: string; title: string; length: string; playLabel: string; poster: Picture };
  header: {
    about: Link;
    businesses: string;
    esg: Link;
    careers: Link;
    contact: Link;
    /** News, once there is an article */
    more: Link[];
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
    legal: Link[];
    top: string;
    copyright: string;
  };
  home: {
    hero: { eyebrow: string; title: string; text: string; primary: Link; secondary: Link; pictures: Picture[]; businesses: Link[] };
    figures: { value: string; label: string }[];
    businesses: {
      title: string;
      text: string;
      blocks: { id: string; title: string; lead?: string; text: string; links: Link[]; more: Link; pictures: Picture[] }[];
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
    heritage: { eyebrow: string; title: string; text: string; motto: string; more: Link };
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
