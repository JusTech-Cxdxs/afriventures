import { businessPages } from "./en-businesses";
import { companyPages, contactPage } from "./en-company";
import { legalPages } from "./en-legal";
import { news, newsLinks } from "./en-news";
import { offices } from "./en-offices";
import { pictures } from "./pictures";
import type { SiteContent } from "./types";

// Every fact here comes from the approved source content. Do not add figures, places or claims.

const section = (page: string, label: string, anchor: string) => ({ label, href: `${page}#${anchor}` });

const inputs = "/agro-inputs";
const processing = "/agro-processing";
const commodities = "/agro-commodities";
const mobility = "/mobility-solutions";
const ventures = "/other-ventures";

export const en: SiteContent = {
  company: {
    name: "Afri Ventures",
    tagline: "Touching Lives Across Africa",
    groupLine: "A Kewalram Chanrai Group company",
    email: "africa@afriventures.com",
    website: "www.afriventures.com",
    // From material/CONTACTS.md: to be confirmed by the client before launch (marked so in the admin).
    phone: "+234 701 998 0505",
    whatsapp: "+234 701 998 0505",
    address: "122-132 Oshodi Apapa Expressway, Isolo, Lagos, Nigeria",
    hours: "Monday to Friday, 8:00 to 17:00",
    social: [
      { name: "LinkedIn", href: "" },
      { name: "Facebook", href: "" },
      { name: "Instagram", href: "" },
      { name: "X", href: "" },
      { name: "YouTube", href: "" },
    ],
    description:
      "Afri Ventures, part of the Kewalram Chanrai Group, operates across agriculture, mobility solutions and other ventures in Africa and international markets.",
  },
  film: {
    url: "https://cozy-truffle-db6e9a.netlify.app/videos/corporate-film.mp4",
    title: "Our corporate video",
    length: "7 minutes",
    playLabel: "Play the corporate video",
    closeLabel: "Close",
    poster: { src: "/images/film-poster.jpg", alt: "" },
  },
  brands: [
    { id: "soueast", name: "Soueast", picture: { src: "/brands/soueast.jpg", alt: "A green Soueast S09 SUV" }, film: "/brands/soueast.mp4", text: "The S05, S06, S07 and S09 SUVs, in Nigeria since April 2026. The S07 has been assembled in Isolo since 20 October 2026.", link: { label: "kewalramnigeria.com", href: "https://kewalramnigeria.com" } },
    { id: "foton", name: "Foton", picture: { src: "/brands/foton.jpg", alt: "The Foton range of trucks, buses and pickups" }, film: "/brands/foton.mp4", wide: true, text: "Pickups, minibuses and trucks. In 2016 a Foton Auman was the first vehicle off our assembly line in Isolo, Lagos.", link: { label: "kewalramnigeria.com", href: "https://kewalramnigeria.com" } },
    { id: "isuzu", name: "Isuzu", picture: { src: "/brands/isuzu.jpg", alt: "Two Isuzu truck chassis cabs" }, film: "/brands/isuzu.mp4", text: "Light, medium and heavy trucks through Koncept Autocentre, assembled at the Isolo hub.", link: { label: "isuzu-nigeria.com", href: "https://isuzu-nigeria.com" } },
    { id: "baic", name: "BAIC", picture: { src: "/brands/baic.jpg", alt: "An orange BAIC B40 4x4" }, film: "/brands/baic.mp4", text: "SUVs and 4x4s, sold in Nigeria by Omni Auto, a sister company in the Kewalram Chanrai Group.", link: { label: "omniauto.com.ng", href: "https://omniauto.com.ng" } },
    { id: "arcfox", name: "Arcfox", picture: { src: "/brands/arcfox.jpg", alt: "A light blue Arcfox electric car" }, film: "/brands/arcfox.mp4", text: "BAIC's electric brand, sold in Nigeria through Omni Auto.", link: { label: "omniauto.com.ng", href: "https://omniauto.com.ng" } },
  ],
  businessPages,
  companyPages,
  contactPage,
  legalPages,
  news,
  offices,
  // Added by the client in the admin. While empty, nothing is shown.
  jobs: { title: "Current openings", closing: "Closes", apply: "Apply", openings: [] },
  theme: { label: "Colour mode", light: "Light", dark: "Dark", system: "Same as my device", device: "Device" },
  language: { label: "Language", note: "Translated by Google. Some words may be imperfect." },
  cookies: {
    title: "Your choice on cookies",
    text: "This site works without tracking. With your permission we may also count visits, to improve it.",
    accept: "Accept",
    reject: "Reject",
    more: { label: "Cookies page", href: "/cookies" },
    settings: "Cookie settings",
  },
  businessLabels: {
    onThisPage: "On this page",
    where: "Where we do it",
    others: "Our other businesses",
    certificates: "Certificates",
    email: "Or write to",
    gallery: "In pictures",
  },
  slider: {
    carousel: "slider",
    previous: "Previous picture",
    next: "Next picture",
    pause: "Pause",
    play: "Play",
    position: "Slide {n} of {total}",
    open: "View full screen",
    close: "Close",
  },
  search: {
    open: "Search",
    title: "Search this site",
    label: "What are you looking for?",
    close: "Close",
    popularTitle: "Popular searches",
    popular: ["Fertilizer", "Cashew", "Foton", "Sunola", "Tractors", "Careers"],
    businesses: "Businesses",
    pages: "Pages",
    companies: "Companies",
    news: "News",
    latest: "Latest news",
    none: "Nothing matches “{query}”. Try one of these:",
    contact: { label: "Or ask us directly", href: "/contact" },
  },
  header: {
    start: { label: "Home", href: "/" },
    about: { label: "About", href: "/about" },
    businesses: "Our Businesses",
    esg: { label: "ESG", href: "/esg" },
    careers: { label: "Careers", href: "/careers" },
    contact: { label: "Contact", href: "/contact" },
    more: newsLinks,
    contactButton: { label: "Contact us", href: "/contact" },
    home: "Afri Ventures, home",
    menu: "Menu",
    close: "Close",
    skip: "Skip to content",
    navigation: "Main",
    breadcrumb: "You are here",
  },
  menu: [
    {
      family: "Agriculture",
      title: "Agro Inputs",
      href: inputs,
      picture: pictures.seedlings,
      sections: [
        {
          links: [
            section(inputs, "Hybrid Seeds", "hybrid-seeds"),
            section(inputs, "Crop Nutrition", "crop-nutrition"),
            section(inputs, "Crop Protection", "crop-protection"),
            section(inputs, "Fertilizers", "fertilizers"),
            section(inputs, "Farm Mechanization", "farm-mechanization"),
            section(inputs, "Farm Implements", "farm-implements"),
          ],
        },
      ],
    },
    {
      family: "Agriculture",
      title: "Agro Processing",
      href: processing,
      picture: pictures.processingLine,
      sections: [
        {
          links: [
            section(processing, "Oil Mill", "oil-mill"),
            section(processing, "Feed Mill", "feed-mill"),
            section(processing, "Sunola Food Park", "sunola-food-park"),
            section(processing, "Cashew Processing", "cashew-processing"),
            section(processing, "Multigrain Processing", "multigrain-processing"),
            section(processing, "Culinary Ingredients", "culinary-ingredients"),
          ],
        },
      ],
    },
    {
      family: "Agriculture",
      title: "Agro Commodities",
      href: commodities,
      picture: pictures.cashewSesameCoffee,
      sections: [
        {
          links: [
            section(commodities, "Raw Cashew Nuts", "raw-cashew-nuts"),
            section(commodities, "Cocoa", "cocoa"),
            section(commodities, "Oil Seeds", "oil-seeds"),
            section(commodities, "Pulses", "pulses"),
            section(commodities, "Sesame", "sesame"),
            section(commodities, "Coffee Beans", "coffee-beans"),
          ],
        },
      ],
    },
    {
      family: "Mobility",
      title: "Mobility Solutions",
      href: mobility,
      picture: pictures.vans,
      sections: [
        {
          title: "Automobiles",
          links: [section(mobility, "Commercial Vehicles", "commercial-vehicles"), section(mobility, "Passenger Vehicles", "passenger-vehicles")],
        },
        {
          title: "After-sales",
          links: [
            section(mobility, "Workshops & Service Centres", "workshops"),
            section(mobility, "Spares & Accessories", "spares-and-accessories"),
            section(mobility, "Tyres", "tyres"),
          ],
        },
      ],
    },
    {
      family: "Diversified",
      title: "Other Ventures",
      href: ventures,
      picture: pictures.mitsubishiCfao,
      sections: [
        {
          links: [
            section(ventures, "Industrial Chemicals", "industrial-chemicals"),
            section(ventures, "Healthcare", "healthcare"),
            section(ventures, "Captive Insurance", "captive-insurance"),
            section(ventures, "Joint Ventures", "joint-ventures"),
          ],
        },
      ],
    },
  ],
  footer: {
    businessesHeading: "Businesses",
    companyHeading: "Company",
    contactHeading: "Contact",
    businesses: [
      { label: "Agro Inputs", href: inputs },
      { label: "Agro Processing", href: processing },
      { label: "Agro Commodities", href: commodities },
      { label: "Mobility Solutions", href: mobility },
      { label: "Other Ventures", href: ventures },
    ],
    company: [
      { label: "Home", href: "/" },
      { label: "About", href: "/about" },
      { label: "ESG", href: "/esg" },
      ...newsLinks,
      { label: "Careers", href: "/careers" },
      { label: "Contact", href: "/contact" },
    ],
    legal: [
      { label: "Privacy notice", href: "/privacy" },
      { label: "Cookie notice", href: "/cookies" },
      { label: "Terms of use", href: "/terms" },
    ],
    top: "Back to top",
    copyright: "Afri Ventures. A Kewalram Chanrai Group company.",
    line: "Touching lives across Africa through agriculture, mobility and other ventures.",
  },
  home: {
    opening: {
      label: "Highlights",
      controls: { slide: "Slide {n} of {total}", previous: "Previous slide", next: "Next slide" },
      slides: [
        {
          eyebrow: "165+ years of heritage",
          title: "Building enterprises that touch lives across Africa",
          text: "Agriculture, mobility and other ventures, part of the Kewalram Chanrai Group.",
          cta: { label: "Explore our businesses", href: "#businesses" },
          second: { label: "Watch our corporate video", href: "#film" },
          picture: { src: "/opening/poster-wide.jpg", alt: "A smiling colleague on a production floor", focus: "40% 30%" },
          phone: "/opening/poster-phone.jpg",
          place: "shift",
          film: { wide: "/opening/film-wide.mp4", phone: "/opening/film-phone.mp4", light: { wide: "/opening/film-wide.hevc.mp4", phone: "/opening/film-phone.hevc.mp4" } },
        },
        {
          eyebrow: "Assembly plant",
          title: "Assembling world-class brands",
          text: "Assembly, painting and inspection by our own team, for vehicles engineered for African roads.",
          cta: { label: "Mobility Solutions", href: mobility },
          second: { label: "Contact us", href: "/contact" },
          picture: { src: "/opening/assembly-poster-wide.jpg", alt: "Vehicles on the assembly line at our plant" },
          phone: "/opening/assembly-poster-phone.jpg",
          film: { wide: "/opening/assembly-wide.mp4", phone: "/opening/assembly-phone.mp4", light: { wide: "/opening/assembly-wide.hevc.mp4", phone: "/opening/assembly-phone.hevc.mp4" } },
        },
        {
          eyebrow: "Agro Processing",
          title: "From African farms to global markets",
          text: "Our mills in Zaria and Yola produce premium soya and vegetable oil.",
          cta: { label: "Agro Processing", href: processing },
          second: { label: "Contact us", href: "/contact" },
          picture: pictures.sunseed,
        },
        {
          eyebrow: "Agro Inputs",
          title: "A one-stop shop for the needs of farmers",
          text: "Seeds, fertilizers, crop protection, tractors and implements.",
          cta: { label: "Agro Inputs", href: inputs },
          second: { label: "Contact us", href: "/contact" },
          picture: { ...pictures.springfield, focus: "72% 40%", whole: true },
        },
        {
          eyebrow: "Cashew Processing",
          title: "A leading cashew processor in Côte d'Ivoire",
          text: "Afcott Cashew supports 4,000+ additional jobs.",
          cta: { label: "Cashew Processing", href: `${processing}#cashew-processing` },
          second: { label: "Contact us", href: "/contact" },
          picture: { ...pictures.cashewDusk, whole: true, focus: "46% 50%" },
          place: "aside",
        },
        {
          eyebrow: "Mobility Solutions",
          title: "Vehicles engineered for African roads",
          text: "World-class brands, assembled, sold and serviced by us.",
          cta: { label: "Mobility Solutions", href: mobility },
          second: { label: "Contact us", href: "/contact" },
          picture: { ...pictures.soueastShowroom, focus: "50% 15%", whole: true },
        },
        {
          eyebrow: "Motorcycles",
          title: "Two wheels across the GCC region",
          text: "We distribute Hero motorcycles and a full range of auto parts.",
          cta: { label: "Motorcycles", href: `${mobility}#motorcycles` },
          second: { label: "Contact us", href: "/contact" },
          picture: { ...pictures.heroShowroom, focus: "50% 25%", whole: true },
        },
        {
          eyebrow: "Other Ventures",
          title: "Partnerships that open new markets",
          text: "With CFAO, we bring the Mitsubishi range to Nigeria.",
          cta: { label: "Other Ventures", href: ventures },
          second: { label: "Contact us", href: "/contact" },
          picture: { ...pictures.mitsubishiCfao, focus: "0% 50%" },
          place: "aside",
        },
      ],
    },
    figures: [
      { value: "165+", label: "Years of heritage" },
      { value: "21+", label: "Products across key industries" },
      { value: "2,600+", label: "Customers worldwide" },
      { value: "20+", label: "Countries of presence" },
    ],
    businesses: {
      title: "Our businesses",
      text: "Complementary businesses in agriculture, mobility solutions and strategic ventures, across Africa and international markets.",
      cards: [
        { title: "Agriculture", text: "End-to-end farm solutions, from inputs to export.", href: inputs, picture: pictures.farmerTraining },
        { title: "Mobility Solutions", text: "World-renowned brands, an assembly plant and after-sales service.", href: mobility, picture: pictures.vehicleAssembly },
        { title: "Other Ventures", text: "Industrial chemicals, healthcare, captive insurance and joint ventures.", href: ventures, picture: { ...pictures.mitsubishiShowroom, focus: "32% 40%" } },
      ],
    },
    companies: {
      title: "Our companies",
      text: "The names behind our work, from cashew and grain to insurance.",
      link: { label: "About the group", href: "/about" },
      cards: [
        { title: "Afcott Grains", text: "Part of our agriculture business.", picture: { ...pictures.grainsSign, whole: true } },
        { title: "Afcott Cashew", text: "Cashew processing in Yamoussoukro.", picture: pictures.cashewPacking },
        { title: "Afcott Nigeria", text: "Organic farming, certified by Ecocert SA.", picture: { ...pictures.farmerProgramme, focus: "100% 50%" } },
        { title: "Sunola Foods", text: "Oil bottling plant and food park.", picture: pictures.bottling },
        { title: "Afri Ventures Insurance", text: "Our captive insurance company, Isle of Man.", picture: { ...pictures.insurance, focus: "22% 50%" } },
        { title: "Healthcare", text: "Affordable medicines for Nigeria.", picture: pictures.pharmacyCounter },
        { title: "Afcott", text: "Opening day at one of our factories.", picture: { ...pictures.factoryOpening, whole: true } },
      ],
    },
    brands: {
      title: "Vehicle brands",
      text: "Choose a brand to see its range.",
      partnersTitle: "Our partners and brands",
      partners: [{ name: "Mahindra & Mahindra" }, { name: "CFAO" }, { name: "Mitsubishi" }, { name: "Sinotruk" }, { name: "Tata" }, { name: "Hero" }, { name: "Foton" }, { name: "Isuzu" }, { name: "Soueast" }, { name: "BAIC" }, { name: "Arcfox" }],
    },
    map: {
      title: "Where we work",
      text: "Origins and markets across Africa, the Gulf and Asia.",
      legend: { origin: "Origins", market: "Markets", insurance: "Captive insurance" },
      seeAll: "See all",
      close: "Close",
      choose: "Choose a country",
      countries: [
        {
          code: "NG",
          name: "Nigeria",
          role: "origin",
          facts: [
            "Fertilizer blending and agrochemical plants in Sagamu",
            "Oil mills in Zaria and Yola",
            "Sesame processing",
            "Vehicle showrooms",
            "Affordable medicines in specialised therapeutic segments",
            "Primary healthcare, including two hospitals in Yola and Zaria",
            "Mitsubishi vehicles through a joint venture with CFAO",
          ],
        },
        { code: "GH", name: "Ghana", role: "origin", facts: ["Ghana: an origin country in our global network."] },
        { code: "CM", name: "Cameroon", role: "origin", facts: ["Fertilizer blending plant in Douala", "Vehicle showrooms"] },
        { code: "CI", name: "Côte d'Ivoire", role: "origin", facts: ["Cashew processing by Afcott Cashew in Yamoussoukro"] },
        { code: "KE", name: "Kenya", role: "origin", facts: ["Kenya: an origin country in our global network."] },
        { code: "TZ", name: "Tanzania", role: "origin", facts: ["Tanzania: an origin country in our global network."] },
        { code: "MW", name: "Malawi", role: "origin", facts: ["Malawi: an origin country in our global network."] },
        { code: "MZ", name: "Mozambique", role: "origin", facts: ["Sesame processing"] },
        { code: "ZA", name: "South Africa", role: "origin", facts: ["South Africa: an origin country in our global network."] },
        { code: "AE", name: "United Arab Emirates", role: "market", facts: ["Hero motorcycles are distributed across the GCC region"] },
        { code: "IN", name: "India", role: "market", facts: ["New cashew processing facilities"] },
        { code: "CN", name: "China", role: "market", facts: ["China: a market in our global network."] },
        { code: "VN", name: "Vietnam", role: "market", facts: ["New cashew processing facilities"] },
        { code: "IM", name: "Isle of Man", role: "insurance", facts: ["A group-owned company that runs the group's insurance programme"] },
      ],
    },
    film: {
      eyebrow: "About us",
      title: "Over 165 Years of Innovation. A Future of Opportunity.",
      text: "Transforming lives across the continent.",
      picture: pictures.sagamuPlant,
      more: { label: "Read our story", href: "/about" },
    },
    impact: {
      eyebrow: "Environment, Social and Governance",
      figure: {
        value: "1.7 million+",
        text: "people served by the group's primary healthcare centres, including G. D. Chanrai Memorial Hospital, Yola, and G. K. Chanrai Memorial Hospital, Zaria.",
      },
      pillars: [
        { title: "Environment", text: "Sustainable farming with smallholder farmers." },
        { title: "Social", text: "Health centres, contract farming and continuous learning." },
        { title: "Governance", text: "165+ years of heritage and enduring partnerships." },
      ],
      picture: pictures.healthTalk,
      more: { label: "Our commitments", href: "/esg" },
    },
    join: {
      title: "Build your career with us",
      text: "Explore opportunities across our businesses and locations.",
      link: { label: "Careers at Afri Ventures", href: "/careers" },
      picture: pictures.staffTogether,
      routesTitle: "Work with us",
      routes: [
        { who: "Customers and distributors", text: "Buy from us or sell our products.", href: "/contact#customer" },
        { who: "Farmers and suppliers", text: "Supply us or farm with us.", href: "/contact#supplier" },
        { who: "Partners", text: "Explore a partnership or joint venture.", href: "/contact#partner" },
        { who: "Journalists", text: "Ask us for information.", href: "/contact#media" },
      ],
    },
  },
  notFound: { title: "Page not found", text: "The page you asked for is not here.", link: { label: "Go to the home page", href: "/" } },
};
