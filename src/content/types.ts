import type { Article as NewsArticle } from "@/lib/article";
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
  /** A silent film that plays over it, on the sliders at the top of pages */
  film?: Film;
};

/** A silent film with its phone version. */
export type Film = {
  wide: string;
  phone: string;
  /** The phone film as a moving picture, for phones that hold back video, and how long it runs */
  moving?: { avif: string; webp: string; seconds: string };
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
  /** Only facts from the approved content, as short lines */
  facts: string[];
};

export type Brand = {
  id: string;
  name: string;
  picture: Picture;
  /** A short silent film, running only while it is on screen */
  film?: string;
  /** A very wide film, shown in its own shape */
  wide?: boolean;
  text: string;
  link: Link;
};

/** A short topic inside a section: half of a pair, or one card in a row. */
export type Item = {
  /** Names from the logo lists */
  logos?: string[];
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
   * quiet: words alone (with items: small cards). rows: items that open one at a time.
   * brands: the vehicle brands.
   */
  layout: "split" | "wide" | "figure" | "journey" | "cards" | "duo" | "quiet" | "brands" | "rows";
  /** Kept in the admin and not shown: words from the old website that the client has not confirmed. */
  hidden?: boolean;
  confirmed?: boolean;
  text?: string[];
  list?: { title: string; items: string[] };
  figure?: { value: string; text: string };
  /** Names from the certifications list */
  certificates?: string[];
  /** Names from the logo lists */
  logos?: string[];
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

export type Article = NewsArticle;

type Band = { title: string; text: string };

/** A large picture card: the picture fills it, with a title and one line at the foot. */
export type Card = { title: string; text: string; href: string; picture: Picture };

/** One slide of the opening. The first also carries a silent film, with its own phone version. */
export type Slide = {
  eyebrow: string;
  title: string;
  text: string;
  cta: Link;
  second: Link;
  picture: Picture;
  /** On wide screens, keeps the words clear of a face ("shift") or of a sign or logo ("aside") */
  place?: "shift" | "aside";
  /** A separate still for upright screens */
  phone?: string;
  film?: Film;
};

/** `id` is what pages point to, so that a logo can be renamed. */
export type Logo = { id?: string; name: string; src: string; href: string; hidden: boolean };
/** mark is empty where the body does not let companies use its logo. */
export type Certification = { id?: string; name: string; note: string; mark: string; href: string; hidden: boolean };

export type OfficeCountry = {
  code: string;
  name: string;
  /** Each of these stays hidden until it is entered */
  address: string;
  phone: string;
  whatsapp: string;
  /** Empty: the email of the first company listed */
  email: string;
  hours: string;
  /** The client has confirmed these details */
  confirmed: boolean;
  /** Enquiries from this country go to this office too, once the site is launched */
  enquiries: boolean;
  companies: OfficeCompany[];
};

/** A company may have its own contacts. They belong to it alone, never to the group or the country. */
export type OfficeCompany = { name: string; email: string; phone?: string; whatsapp?: string; website?: string; address?: string };

export type SiteContent = {
  welcome: { show: boolean; seconds: string };
  /** The words of the assistant's window. Its name and greeting are set under Assistant in the admin. */
  chat: {
    ai: string; open: string; close: string; talk: string; contact: string;
    hide: string;
    show: string;
    notice: string; privacy: string; start: string;
    write: string; send: string; thinking: string;
    pageGreeting: string; pageQuestions: string[];
    leave: string; yourName: string; yourEmail: string; yourMessage: string; sendMessage: string; cancel: string;
    whatsappWord: string; email: string; address: string; hours: string; phone: string; offices: string;
  };
  logos: { partners: Logo[]; certifications: Certification[]; community: Logo[] };
  brands: Brand[];
  businessPages: ContentPage[];
  companyPages: ContentPage[];
  contactPage: {
    title: string;
    description: string;
    intro: string;
    action: string;
    emailAction: string;
    callAction: string;
    /** The office shown at the top, the list to change its country, and the link to them all */
    nearest: { title: string; country: string; all: string };
    picture: Picture;
    teams: { id: string; who: string; text: string }[];
    form: {
      title: string;
      kind: string;
      kinds: { buy: string; supply: string; partnership: string; cv: string; press: string; other: string };
      business: string;
      anyBusiness: string;
      choose: string;
      companyRequired: string;
      countryRequired: string;
      position: string;
      name: string;
      email: string;
      phone: string;
      company: string;
      country: string;
      noMatch: string;
      elsewhere: string;
      clear: string;
      /** Asked when Other Ventures is chosen */
      part: string;
      cv: string;
      /** Shown when the website has no database yet */
      offline: string;
      message: string;
      privacy: string;
      privacyLink: string;
      send: string;
      sending: string;
      sent: string;
      reference: string;
      errors: { check: string; cv: string; busy: string; failed: string };
    };
  };
  legalPages: LegalPage[];
  offices: {
    title: string;
    text: string;
    /** The search box above the list, and what is said when it finds nothing. */
    find: string;
    nothing: string;
    write: string;
    countries: OfficeCountry[];
  };
  /** Openings shown on the Careers page until their closing date. */
  jobs: {
    title: string;
    /** Shown before the closing date */
    closing: string;
    apply: string;
    openings: { title: string; location: string; text: string; closes: string }[];
  };
  news: {
    title: string;
    description: string;
    homeText: string;
    read: string;
    all: string;
    by: string;
    minutes: string;
    share: string;
    copy: string;
    copied: string;
    previous: string;
    next: string;
    related: string;
    everything: string;
    search: string;
    none: string;
    newer: string;
    older: string;
    /** Newest first. While empty, News is not linked anywhere and its pages do not exist. */
    articles: Article[];
  };
  theme: { label: string; appearance: string; light: string; dark: string; system: string; device: string };
  cookies: { title: string; text: string; accept: string; reject: string; more: Link; settings: string; customise: string; panelTitle: string; intro: string; current: { none: string; accepted: string; rejected: string }; essential: { title: string; text: string; state: string }; stats: { title: string; text: string }; decline: string; save: string; close: string };
  businessLabels: { onThisPage: string; where: string; others: string; certificates: string; email: string; gallery: string };
  slider: SliderLabels;
  search: {
    open: string;
    title: string;
    label: string;
    close: string;
    popularTitle: string;
    popular: string[];
    businesses: string;
    pages: string;
    companies: string;
    news: string;
    latest: string;
    none: string;
    contact: Link;
  };
  company: {
    name: string;
    tagline: string;
    groupLine: string;
    email: string;
    website: string;
    description: string;
    /** The general contact's email has been confirmed by the client */
    confirmed: boolean;
    social: { name: "LinkedIn" | "Facebook" | "Instagram" | "X" | "YouTube"; href: string }[];
  };
  film: { url: string; title: string; length: string; playLabel: string; closeLabel: string; poster: Picture };
  language: { label: string; note: string };
  header: {
    start: Link;
    about: Link;
    businesses: string;
    esg: Link;
    careers: Link;
    /** News, once there is an article */
    more: Link[];
    contactButton: Link;
    home: string;
    menu: string;
    close: string;
    skip: string;
    navigation: string;
    breadcrumb: string;
  };
  menu: MenuGroup[];
  footer: {
    businessesHeading: string;
    companyHeading: string;
    contactHeading: string;
    office: string;
    businesses: Link[];
    company: Link[];
    legal: Link[];
    top: string;
    line: string;
    copyright: string;
  };
  home: {
    /** The order of the blocks below the opening; a hidden one is left out */
    layout: { id: string; title: string; hidden?: boolean }[];
    opening: {
      label: string;
      slides: Slide[];
      controls: { slide: string; previous: string; next: string };
    };
    figures: { value: string; label: string }[];
    businesses: Band & { cards: Card[] };
    companies: Band & { link: Link; cards: (Omit<Card, "href">)[] };
    brands: { title: string; text: string; partnersTitle: string };
    map: {
      title: string;
      text: string;
      legend: Record<Country["role"], string>;
      choose: string;
      seeAll: string;
      close: string;
      countries: Country[];
    };
    film: {
      picture: Picture; eyebrow: string; title: string; text: string; more: Link };
    impact: {
      eyebrow: string;
      figure: { value: string; text: string };
      pillars: { title: string; text: string }[];
      picture: Picture;
      more: Link;
    };
    join: { title: string; text: string; link: Link; picture: Picture; routesTitle: string; routes: { who: string; text: string; href: string }[] };
  };
  notFound: { title: string; text: string; link: Link };
};
