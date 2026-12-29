import { pictures as p } from "./pictures";
import type { ContentPage, SiteContent } from "./types";

// About, ESG, Careers and Contact. Company facts come from the approved content and the film.

export const companyPages: ContentPage[] = [
  {
    slug: "about",
    family: "About us",
    title: "Over 165 Years of Innovation. A Future of Opportunity.",
    description: "Afri Ventures is a wholly owned subsidiary of the Kewalram Chanrai Group, a global group with a legacy of over 165 years.",
    intro: "A subsidiary of the Kewalram Chanrai Group, Afri Ventures has grown across Africa for more than a century and a half, with one mission: to improve lives.",
    hero: [p.headOffice, p.cashewDusk, p.sagamuDay],
    sections: [
      {
        id: "heritage",
        layout: "journey",
        title: "Our heritage",
        steps: [
          { title: "165+ years", text: "The legacy of the Kewalram Chanrai Group, our parent company." },
          { title: "1920 to 2025", text: "The century our corporate video counts through: what started then has created strong footprints across Africa." },
          { title: "Seventh generation", text: "The group is now led by its seventh generation." },
          { title: "Today", text: "Agriculture, mobility and other ventures, serving Africa and international markets." },
        ],
      },
      {
        id: "group",
        layout: "split",
        title: "Part of the Kewalram Chanrai Group",
        text: [
          "Afri Ventures is a wholly owned subsidiary of the Kewalram Chanrai Group, a global conglomerate.",
          "The group's businesses include Afri Ventures, Kewalram Indonesia and Easyaccess Financial Services.",
        ],
        pictures: [p.boardroom, p.reception],
      },
      {
        id: "what-we-do",
        layout: "quiet",
        title: "What we do",
        text: [
          "A diversified multinational group with a presence across Africa and international markets, bringing together complementary businesses in agriculture, mobility solutions and strategic ventures. Built on enduring partnerships, operational excellence and a commitment to creating sustainable value and quality products across the markets we serve.",
          "Agriculture offers end-to-end farm solutions spanning the entire value chain, from sourcing quality farm inputs and cultivating high-quality produce to sourcing, processing and exporting agricultural commodities to global markets.",
        ],
      },
      {
        id: "companies",
        layout: "cards",
        title: "Our companies",
        items: [
          { id: "afcott-grains", title: "Afcott Grains", pictures: [p.grainsSign] },
          { id: "sunseed", title: "Sunseed", text: "Soya and vegetable oil.", pictures: [p.sunseed] },
          { id: "springfield", title: "Springfield Agro", text: "Crop protection.", pictures: [p.springfield] },
          { id: "insurance", title: "Afri Ventures Insurance", text: "Captive insurance in the Isle of Man.", pictures: [p.insurance] },
        ],
      },
      {
        id: "mission",
        layout: "wide",
        title: "Transforming lives across the continent",
        text: ["We believe in an Africa that thrives, where businesses build opportunity, communities grow stronger and lives are touched."],
        pictures: [p.sagamuPlant, p.cashewPlant],
      },
    ],
    contact: { title: "Talk to our team", text: "Customers, suppliers, partners and journalists are welcome.", link: { label: "Contact us", href: "/contact" } },
  },
  {
    slug: "esg",
    family: "ESG",
    title: "Environment, Social and Governance",
    description: "How Afri Ventures serves communities and farmers: primary healthcare for over 1.7 million people, sustainable farming and responsible partnerships.",
    intro: "We grow responsibly, and create lasting value for our people, our partners and the communities we serve.",
    hero: [p.healthTalk],
    sections: [
      {
        id: "community-health",
        layout: "figure",
        title: "Community health",
        figure: {
          value: "1.7 million+",
          text: "people served by the group's primary healthcare centres, including G. D. Chanrai Memorial Hospital, Yola, and G. K. Chanrai Memorial Hospital, Zaria.",
        },
        text: [
          "Women and children come first, including malnourished children, with care before and after birth.",
          "Blood donation drives, revived healthcare centres and help to facilities across the country build healthier communities.",
        ],
        list: { title: "We are proud to support", items: ["Indo Eye Care, Lagos", "Abuja Eye Hospital, Abuja", "Mother and child care", "Community wellness"] },
      },
      {
        id: "care",
        layout: "cards",
        title: "Care in the community",
        items: [
          { id: "hospital", title: "G. D. Chanrai Memorial Hospital", text: "Yola.", pictures: [p.hospital] },
          { id: "centres", title: "Primary healthcare centres", text: "Care close to home.", pictures: [p.healthCentre] },
          { id: "medicines", title: "Affordable medicines", text: "Specialised therapeutic segments, for Nigeria.", pictures: [p.pharmacyCounter] },
        ],
      },
      {
        id: "environment",
        layout: "split",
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
        pictures: [p.farmerTraining, p.mahindra],
      },
      {
        id: "social",
        layout: "split",
        title: "Social",
        text: ["Our people, our strength: we foster collaboration, growth and engagement."],
        list: {
          title: "What we do",
          items: [
            "Contract farming",
            "Group-owned public health centres focused on women and child care",
            "Continuous learning, with specialised courses at renowned institutions in Finance, IT, Production, Business Management and more",
            "Cashew processing that supports 4,000+ additional jobs",
          ],
        },
        pictures: [p.womenColleagues],
      },
      {
        id: "governance",
        layout: "quiet",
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
    contact: { title: "Partner with us for impact", text: "Talk to us about community and farming partnerships.", link: { label: "Discuss a partnership", href: "/contact#partner" } },
  },
  {
    slug: "careers",
    family: "Careers",
    title: "Build your career with us",
    description: "Careers at Afri Ventures: opportunities across agriculture, mobility and other businesses, with training and skill development.",
    intro: "Work that reaches farms, roads and homes across Africa. Explore opportunities across our businesses and locations.",
    hero: [p.womenStaff, p.factoryOpening],
    sections: [
      {
        id: "people",
        layout: "cards",
        title: "Our people, our strength",
        items: [
          { id: "together", title: "One team", text: "Collaboration and engagement, on and off the job.", pictures: [p.staffTogether] },
          { id: "sport", title: "Team building", text: "Teams that play together work well together.", pictures: [p.sportsDay] },
          { id: "plants", title: "Skilled work", text: "In plants, workshops and laboratories.", pictures: [p.plantStaff] },
          { id: "growth", title: "Room to grow", text: "Skill development at every stage.", pictures: [p.labColleague] },
        ],
      },
      {
        id: "learning",
        layout: "split",
        title: "Learning never stops",
        text: ["We invest in training, with specialised courses at renowned institutions in Finance, IT, Production, Business Management and more."],
        pictures: [p.staffTraining],
      },
      {
        id: "openings",
        layout: "quiet",
        title: "Open roles",
        text: ["No roles are listed today. Send us your CV and tell us the work you are looking for: we would like to hear from you."],
        link: { label: "Send your CV", href: "/contact#careers" },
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
  picture: p.reception,
  form: {
    title: "Send us a message",
    team: "Who is it for?",
    choose: "Choose a team",
    name: "Your name",
    email: "Email",
    phone: "Phone (optional)",
    company: "Company (optional)",
    country: "Country (optional)",
    otherCountry: "Another country",
    cv: "Your CV (PDF or Word, up to 4 MB)",
    offline: "The form is not switched on yet. Please email us and say which team your message is for:",
    message: "Your message",
    privacy: "We use what you send only to answer you.",
    privacyLink: "Privacy notice",
    send: "Send message",
    sending: "Sending…",
    sent: "Thank you. Your message has reached us, and we will answer you by email.",
    errors: {
      cv: "The CV must be a PDF or Word file of 4 MB or less.",
      check: "Please check the fields: a team, your name, an email address and a message of at least ten characters.",
      busy: "Several messages have come from your connection. Please try again in an hour, or email us.",
      failed: "The message could not be saved just now. Please email us instead.",
    },
  },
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
