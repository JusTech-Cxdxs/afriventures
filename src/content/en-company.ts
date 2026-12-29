import { picture } from "./picture";
import type { ContentPage, SiteContent } from "./types";

// About, ESG, Careers, Contact and Privacy. Company facts come from the approved content and the film.

export const companyPages: ContentPage[] = [
  {
    slug: "about",
    family: "About us",
    title: "Over 165 Years of Innovation. A Future of Opportunity.",
    description: "Afri Ventures is a wholly owned subsidiary of the Kewalram Chanrai Group, a global group with a legacy of over 165 years.",
    intro:
      "As a subsidiary of the Kewalram Chanrai Group, Afri Ventures has grown across Africa since its inception more than a century and a half ago, with a mission to improve lives across the continent and in global markets.",
    picture: picture("head-office", "The head office building"),
    layout: "rows",
    sections: [
      {
        id: "heritage",
        title: "Our heritage",
        years: ["1920", "2000", "2025"],
        text: ["What started a century ago has created strong footprints across Africa."],
        pictures: [picture("sagamu-plant-aerial", "The Sagamu plant seen from above")],
      },
      {
        id: "group",
        title: "Part of the Kewalram Chanrai Group",
        text: [
          "Afri Ventures is a wholly owned subsidiary of the Kewalram Chanrai Group, a global conglomerate with a legacy of over 165 years, now in its seventh generation of leadership.",
          "The group's businesses include Afri Ventures, Kewalram Indonesia and Easyaccess Financial Services.",
        ],
        pictures: [picture("boardroom", "A meeting around the boardroom table"), picture("reception", "The reception of a Kewalram Chanrai Group office")],
      },
      {
        id: "mission",
        title: "Transforming lives across the continent",
        text: [
          "We are part of Africa's journey of transformation and progress, with a mission to improve life across the continent.",
          "We believe in an Africa that thrives, where businesses build opportunity, communities grow stronger and lives are touched.",
        ],
        pictures: [picture("cashew-factory-aerial", "A cashew factory and its surroundings seen from above")],
      },
    ],
    contact: { title: "Touching Lives Across Africa", text: "Customers, suppliers, partners and journalists are welcome.", link: { label: "Contact us", href: "/contact" } },
  },
  {
    slug: "esg",
    family: "ESG",
    title: "Environment, Social and Governance",
    description: "How Afri Ventures serves communities and farmers: primary healthcare for over 1.7 million people, sustainable farming and responsible partnerships.",
    intro: "Committed to responsible growth, we create lasting value for our people, our partners and the communities we serve for a thriving Africa.",
    picture: picture("community-health-talk", "Women seated in a shaded courtyard during a health talk"),
    layout: "rows",
    sections: [
      {
        id: "community-health",
        title: "Community health",
        figure: {
          value: "1.7 million+",
          text: "people served by the group's primary healthcare centres, including G. D. Chanrai Memorial Hospital, Yola, and G. K. Chanrai Memorial Hospital, Zaria.",
        },
        text: [
          "Our primary healthcare focuses on women and children, including malnourished children, with care before and after birth.",
          "Corporate social responsibility takes touching lives beyond business: blood donation drives, revived healthcare centres and help to healthcare facilities across the country, building healthier communities.",
        ],
        list: {
          title: "We are proud to support",
          items: ["Indo Eye Care, Lagos", "Abuja Eye Hospital, Abuja", "Mother and child care", "Community wellness"],
        },
        pictures: [
          picture("gd-chanrai-hospital", "The G. D. Chanrai Memorial Hospital building"),
          picture("health-centre-building", "A primary healthcare centre"),
        ],
      },
      {
        id: "environment",
        title: "Environment",
        list: {
          title: "What we do",
          items: [
            "Sustainable farming through agricultural extension programmes",
            "Partnering with smallholder farmers",
            "Responsible sourcing and processing",
            "Organic farming through Afcott Nigeria Limited, certified by Ecocert SA from seed to harvest",
          ],
        },
        pictures: [picture("farmer-training", "Farmers listening to a trainer standing next to bags of fertilizer")],
      },
      {
        id: "social",
        title: "Social",
        text: ["Our people, our strength: we foster collaboration, growth and engagement through training, skill development and team-building."],
        list: {
          title: "What we do",
          items: [
            "Contract farming",
            "Group-owned public health centres focused on women and child care",
            "Continuous learning, with specialised courses at renowned institutions in Finance, IT, Production, Business Management and more",
            "Cashew processing that supports 4,000+ additional jobs",
          ],
        },
        pictures: [picture("women-colleagues", "Women colleagues standing together and smiling")],
      },
      {
        id: "governance",
        title: "Governance",
        list: {
          title: "What we stand on",
          items: ["165+ years of heritage", "Sustainable value creation", "Enduring partnerships", "Joint ventures with reputable international partners"],
        },
        certificates: [
          { name: "Cashew food safety and ethics", note: "Afcott Cashew: BRCGS Food Safety AA+, Halal, Sedex 4-pillar and FDA Food Safety Modernization Act." },
          { name: "Organic standards", note: "Afcott Nigeria: Ecocert Organic Standard and USDA National Organic Program certificates dated March 2024." },
        ],
      },
    ],
    contact: { title: "Work with us on impact", text: "Talk to us about community and farming partnerships.", link: { label: "Discuss a partnership", href: "/contact#partner" } },
  },
  {
    slug: "careers",
    family: "Careers",
    title: "Build your career with us",
    description: "Careers at Afri Ventures: opportunities across agriculture, mobility and other businesses, with training and skill development.",
    intro: "Explore opportunities across our businesses and locations.",
    picture: picture("women-staff", "A large group of women colleagues smiling and waving"),
    layout: "rows",
    sections: [
      {
        id: "people",
        title: "Our people, our strength",
        text: ["We value our people. We foster collaboration, growth and engagement through training, skill development and team-building activities."],
        pictures: [picture("sports-day", "Teams gathered at a company football league"), picture("plant-staff", "Staff at work in one of the plants")],
      },
      {
        id: "learning",
        title: "Learning",
        text: ["Continuous learning, with specialised courses at renowned institutions in Finance, IT, Production, Business Management and more."],
        pictures: [picture("staff-training", "Technicians in a training session")],
      },
      {
        id: "openings",
        title: "Open roles",
        text: ["There are no open roles listed at the moment. Send us your CV and tell us the work you are looking for."],
        enquire: { label: "Send your CV", href: "/contact#careers" },
      },
    ],
    contact: { title: "Send us your CV", text: "Tell us about your experience and where you would like to work.", link: { label: "Contact our careers team", href: "/contact#careers" } },
  },
];

export const contactPage: SiteContent["contactPage"] = {
  title: "Contact us",
  description: "Contact Afri Ventures: customers, suppliers, partners, job seekers and journalists.",
  intro: "Choose what you need, so your message reaches the right team.",
  action: "Email this team",
  teams: [
    { id: "customer", who: "Customers and distributors", text: "Buy from us or sell our products." },
    { id: "supplier", who: "Farmers and suppliers", text: "Supply us or farm with us." },
    { id: "partner", who: "Partners", text: "Partnerships and joint ventures." },
    { id: "agro-inputs", who: "Agro Inputs", text: "Seeds, fertilizers, crop protection, tractors and implements." },
    { id: "agro-processing", who: "Agro Processing", text: "Oil, animal feed, cashew, sesame and foods." },
    { id: "agro-commodities", who: "Agro Commodities", text: "Cashew, cocoa, oil seeds, pulses, sesame and coffee." },
    { id: "mobility", who: "Mobility Solutions", text: "Vehicles, fleets, service, spare parts and tyres." },
    { id: "other-ventures", who: "Other Ventures", text: "Industrial chemicals, healthcare and insurance." },
    { id: "careers", who: "Job seekers", text: "Send your CV." },
    { id: "media", who: "Journalists", text: "Ask us for information." },
  ],
};

export const privacyPage: SiteContent["privacyPage"] = {
  title: "Privacy",
  description: "How this website treats information about its visitors.",
  updated: "Last updated December 2026",
  sections: [
    {
      title: "What this website collects",
      text: [
        "This website sets no cookies, runs no advertising or tracking tools and has no sign-up for visitors.",
        "As with any website, the servers that deliver it record technical details of each request, such as the address of your connection, the page asked for and the time. These records are used to keep the site running and secure.",
      ],
    },
    {
      title: "When you write to us",
      text: [
        "If you email us, we receive your email address and whatever you choose to tell us. We use it to answer you and to pass your message to the right team.",
      ],
    },
    {
      title: "Films and other websites",
      text: [
        "Our corporate film is fetched from a separate server only when you press play. Links to our brand websites take you to sites with their own privacy terms.",
      ],
    },
    {
      title: "Your choices",
      text: ["You may ask what we hold about you, ask us to correct it or ask us to delete it. Write to africa@afriventures.com."],
    },
  ],
};
