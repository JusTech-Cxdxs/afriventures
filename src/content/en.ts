import { businessPages } from "./en-businesses";
import { companyPages, contactPage } from "./en-company";
import { legalPages } from "./en-legal";
import { news, newsLinks } from "./en-news";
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
    description:
      "Afri Ventures, part of the Kewalram Chanrai Group, operates across agriculture, mobility solutions and other ventures in Africa and international markets.",
  },
  film: {
    url: "https://cozy-truffle-db6e9a.netlify.app/videos/corporate-film.mp4",
    title: "Our corporate film",
    length: "7 minutes",
    playLabel: "Play the corporate film",
    poster: { src: "/images/film-poster.jpg", alt: "" },
  },
  brands: [
    { id: "foton", name: "Foton", picture: { src: "/brands/foton.jpg", alt: "The Foton range of trucks, buses and pickups" }, film: "/brands/foton.mp4", text: "Pickups, minibuses and trucks. In 2016 a Foton Auman was the first vehicle off our assembly line in Isolo, Lagos.", link: { label: "kewalramnigeria.com", href: "https://kewalramnigeria.com" } },
    { id: "isuzu", name: "Isuzu", picture: { src: "/brands/isuzu.jpg", alt: "Two Isuzu truck chassis cabs" }, text: "Light, medium and heavy trucks through Koncept Autocentre, assembled at the Isolo hub.", link: { label: "isuzu-nigeria.com", href: "https://isuzu-nigeria.com" } },
    { id: "soueast", name: "Soueast", picture: { src: "/brands/soueast.jpg", alt: "A green Soueast S09 SUV" }, film: "/brands/soueast.mp4", text: "The S05, S06, S07 and S09 SUVs, in Nigeria since April 2026. The S07 has been assembled in Isolo since 20 October 2026.", link: { label: "kewalramnigeria.com", href: "https://kewalramnigeria.com" } },
    { id: "baic", name: "BAIC", picture: { src: "/brands/baic.jpg", alt: "An orange BAIC B40 4x4" }, film: "/brands/baic.mp4", text: "SUVs and 4x4s, sold in Nigeria by Omni Auto, a sister company in the Kewalram Chanrai Group.", link: { label: "omniauto.com.ng", href: "https://omniauto.com.ng" } },
    { id: "arcfox", name: "Arcfox", picture: { src: "/brands/arcfox.jpg", alt: "A light blue Arcfox electric car" }, film: "/brands/arcfox.mp4", text: "BAIC's electric brand, sold in Nigeria through Omni Auto.", link: { label: "omniauto.com.ng", href: "https://omniauto.com.ng" } },
  ],
  businessPages,
  companyPages,
  contactPage,
  legalPages,
  news,
  theme: { label: "Colour mode", light: "Light", dark: "Dark", system: "Same as my device" },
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
  search: { open: "Search", title: "Search this site", label: "What are you looking for?", none: "Nothing matches. Try another word, or contact us.", close: "Close", hint: "For example: fertilizer, Foton, cashew" },
  header: {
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
      { label: "About", href: "/about" },
      { label: "ESG", href: "/esg" },
      { label: "Careers", href: "/careers" },
      { label: "Contact", href: "/contact" },
      ...newsLinks,
    ],
    legal: [
      { label: "Privacy", href: "/privacy" },
      { label: "Cookies", href: "/cookies" },
      { label: "Terms of use", href: "/terms" },
    ],
    top: "Back to top",
    copyright: "© Afri Ventures. A Kewalram Chanrai Group company.",
  },
  home: {
    hero: {
      eyebrow: "165+ Years of Heritage",
      title: "Building enterprises that touch lives across Africa",
      text: "Afri Ventures, part of the Kewalram Chanrai Group, operates across agriculture, mobility solutions and other ventures, serving markets in Africa, the UAE, India, China and Vietnam.",
      primary: { label: "Explore our businesses", href: "#businesses" },
      secondary: { label: "Watch our corporate video", href: "#film" },
      pictures: [
        pictures.labColleague,
        pictures.cashewDusk,
        pictures.grainsSign,
        pictures.factoryOpening,
        pictures.sunseed,
        pictures.springfield,
        pictures.soueastShowroom,
        pictures.heroShowroom,
      ],
      businesses: [
        { label: "Agriculture", href: "#agriculture" },
        { label: "Mobility Solutions", href: "#mobility" },
        { label: "Other Ventures", href: "#ventures" },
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
      text: "A diversified multinational group with a presence across Africa and international markets, bringing together complementary businesses in agriculture, mobility solutions and strategic ventures. Built on enduring partnerships, operational excellence and a commitment to creating sustainable value and quality products across the markets we serve.",
      blocks: [
        {
          id: "agriculture",
          title: "Agriculture",
          lead: "End-to-end farm solutions",
          text: "Comprehensive agricultural solutions spanning the entire value chain, from sourcing quality farm inputs and cultivating high-quality produce to sourcing, processing and exporting agricultural commodities to global markets. Its three pillars, agro inputs, agro processing and agro commodities, empower farmers and help to ensure food security.",
          links: [
            { label: "Agro Inputs", href: inputs },
            { label: "Agro Processing", href: processing },
            { label: "Agro Commodities", href: commodities },
          ],
          more: { label: "Learn more about Agriculture", href: inputs },
          pictures: [pictures.farmerTraining, pictures.mahindra, pictures.sagamuDay, pictures.tractor, pictures.cashewPacking, pictures.sunolaOil],
        },
        {
          id: "mobility",
          title: "Mobility Solutions",
          text: "Import and distribution of world-renowned brands, backed by an assembly plant and after-sales service.",
          links: [
            section(mobility, "Automobiles", "commercial-vehicles"),
            section(mobility, "Workshops & Service Centres", "workshops"),
            section(mobility, "Tyres", "tyres"),
          ],
          more: { label: "Learn more about Mobility", href: mobility },
          pictures: [pictures.vehicleAssembly, pictures.truckOnLift, pictures.assemblyLine, pictures.assemblyHall],
        },
        {
          id: "ventures",
          title: "Other Ventures",
          text: "Industrial chemicals, captive insurance and strategic joint ventures with international partners.",
          links: [
            section(ventures, "Industrial Chemicals", "industrial-chemicals"),
            section(ventures, "Healthcare", "healthcare"),
            section(ventures, "Captive Insurance", "captive-insurance"),
            section(ventures, "Joint Ventures", "joint-ventures"),
          ],
          more: { label: "Learn more about Other Ventures", href: ventures },
          pictures: [pictures.mitsubishiShowroom, pictures.pharmacyCounter, pictures.mitsubishiCfao],
        },
      ],
    },
    brandStrip: { title: "Vehicle brands", pause: "Pause", play: "Move" },
    partners: {
      title: "Our partners and brands",
      names: ["Mahindra & Mahindra", "CFAO", "Mitsubishi", "Sinotruk", "Tata", "Hero"],
    },
    map: {
      title: "Where we work",
      text: "Origins and markets across Africa, the Gulf and Asia.",
      legend: { origin: "Origin", market: "Market", insurance: "Captive insurance" },
      choose: "Choose a country",
      countries: [
        {
          code: "NG",
          name: "Nigeria",
          role: "origin",
          facts: [
            "Fertilizer blending plant and agrochemical plant in Sagamu",
            "Oil mills in Zaria and Yola",
            "Sesame processing",
            "Vehicle showrooms",
            "Affordable medicines in specialised therapeutic segments",
            "Primary healthcare, including two hospitals in Yola and Zaria",
            "Mitsubishi vehicles through a joint venture with CFAO",
          ],
        },
        { code: "GH", name: "Ghana", role: "origin", facts: [] },
        { code: "CM", name: "Cameroon", role: "origin", facts: ["Fertilizer blending plant in Douala", "Vehicle showrooms"] },
        { code: "CI", name: "Côte d'Ivoire", role: "origin", facts: ["Cashew processing by Afcott Cashew in Yamoussoukro"] },
        { code: "KE", name: "Kenya", role: "origin", facts: [] },
        { code: "TZ", name: "Tanzania", role: "origin", facts: [] },
        { code: "MW", name: "Malawi", role: "origin", facts: [] },
        { code: "MZ", name: "Mozambique", role: "origin", facts: ["Sesame processing"] },
        { code: "ZA", name: "South Africa", role: "origin", facts: [] },
        { code: "AE", name: "United Arab Emirates", role: "market", facts: ["Hero motorcycles are distributed across the GCC region"] },
        { code: "IN", name: "India", role: "market", facts: ["New cashew processing facilities"] },
        { code: "CN", name: "China", role: "market", facts: [] },
        { code: "VN", name: "Vietnam", role: "market", facts: ["New cashew processing facilities"] },
        { code: "IM", name: "Isle of Man", role: "insurance", facts: ["A group-owned company that runs the group's insurance programme"] },
      ],
    },
    heritage: {
      eyebrow: "About us",
      title: "Over 165 Years of Innovation. A Future of Opportunity.",
      text: "As a subsidiary of the Kewalram Chanrai Group, Afri Ventures has grown across Africa since its inception more than a century and a half ago, with a mission to improve lives across the continent and in global markets.",
      motto: "Transforming lives across the continent.",
      more: { label: "Read our story", href: "/about" },
    },
    esg: {
      eyebrow: "ESG",
      title: "Environment, Social and Governance",
      text: "Committed to responsible growth, we create lasting value for our people, our partners and the communities we serve for a thriving Africa.",
      figure: {
        value: "1.7 million+",
        text: "people served by the group's primary healthcare centres, including G. D. Chanrai Memorial Hospital, Yola, and G. K. Chanrai Memorial Hospital, Zaria.",
      },
      pillars: [
        {
          title: "Environment",
          points: [
            "Sustainable farming through agricultural extension programmes",
            "Partnering with smallholder farmers",
            "Responsible sourcing and processing",
          ],
        },
        {
          title: "Social",
          points: [
            "Contract farming",
            "Group-owned public health centres focused on women and child care",
            "Continuous learning, with specialised courses at renowned institutions",
          ],
        },
        {
          title: "Governance",
          points: ["165+ years of heritage", "Sustainable value creation and enduring partnerships", "Joint ventures with reputable international partners"],
        },
      ],
      picture: pictures.healthTalk,
      more: { label: "Our commitments", href: "/esg" },
    },
    paths: {
      title: "Work with us",
      routes: [
        { who: "Customers and distributors", text: "Buy from us or sell our products.", link: { label: "Make an enquiry", href: "/contact#customer" } },
        { who: "Farmers and suppliers", text: "Supply us or farm with us.", link: { label: "Talk to our team", href: "/contact#supplier" } },
        { who: "Partners", text: "Explore a partnership or joint venture.", link: { label: "Discuss a partnership", href: "/contact#partner" } },
        { who: "Job seekers", text: "Build your career with us.", link: { label: "Send your CV", href: "/contact#careers" } },
        { who: "Journalists", text: "Ask us for information.", link: { label: "Contact us for media", href: "/contact#media" } },
      ],
    },
    careers: {
      title: "Build your career with us",
      text: "Explore opportunities across our businesses and locations.",
      link: { label: "Careers at Afri Ventures", href: "/careers" },
      picture: pictures.staffTogether,
    },
  },
  notFound: { title: "Page not found", text: "The page you asked for is not here.", link: { label: "Go to the home page", href: "/" } },
};
