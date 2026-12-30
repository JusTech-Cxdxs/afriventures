import { pictures } from "./pictures";
import type { Block } from "@/lib/article";
import type { Link, SiteContent } from "./types";

// Every sentence here comes from the approved content. A date is given only where it is confirmed.
// With no articles, News is linked nowhere and its pages do not exist.

const text = (paragraphs: string[], link: { label: string; href: string }): Block[] => [...paragraphs.map((html) => ({ type: "paragraph" as const, html })), { type: "button", ...link }];

export const news: SiteContent["news"] = {
  title: "News & Insights",
  description: "News and insights from Afri Ventures and its businesses.",
  homeText: "What we are building, growing and caring for.",
  read: "Read the story",
  all: "All news and insights",
  by: "By",
  minutes: "min read",
  share: "Share",
  copy: "Copy link",
  copied: "Link copied",
  previous: "Previous story",
  next: "Next story",
  related: "Related news",
  everything: "All",
  search: "Search the news",
  none: "No story matches. Try another word or category.",
  newer: "Newer",
  older: "Older",
  articles: [
    {
      slug: "isolo-assembly-soueast-s07",
      author: "",
      seoTitle: "",
      seoDescription: "",
      category: "Mobility",
      title: "Isolo assembly: from the Foton Auman to the Soueast S07",
      date: "2026-10-20",
      summary: "Our assembly line in Isolo, Lagos, started with a Foton Auman in 2016. Since 20 October 2026 it has also assembled the Soueast S07.",
      picture: pictures.assemblyHall,
      blocks: text(
        [
          "In 2016 a Foton Auman was the first vehicle off the group's assembly line in Isolo, Lagos.",
          "The Isolo hub also assembles Isuzu light, medium and heavy trucks, offered through Koncept Autocentre.",
          "Soueast came to Nigeria in April 2026 with the S05, S06, S07 and S09 SUVs. Since 20 October 2026 the S07 has been assembled in Isolo.",
          "Our assembly plant builds vehicles engineered for African roads, with assembly, painting and inspection.",
        ],
        { label: "Mobility Solutions", href: "/mobility-solutions" },
      ),
    },
    {
      slug: "afcott-cashew-yamoussoukro",
      date: "",
      author: "",
      seoTitle: "",
      seoDescription: "",
      category: "Agro Processing",
      title: "Afcott Cashew in Yamoussoukro",
      summary: "A leading cashew processor in Côte d'Ivoire, with globally recognised certifications.",
      picture: pictures.cashewBuilding,
      blocks: text(
        [
          "Afcott Cashew, in Yamoussoukro, is a leading processor of raw cashew in Côte d'Ivoire.",
          "It is accredited with globally recognised certifications, a mark of our commitment to quality, safety and ethical practices.",
          "The business supports more than 4,000 additional jobs.",
          "With new facilities in India and Vietnam, we are set to meet growing global demand for cashew.",
        ],
        { label: "Cashew Processing", href: "/agro-processing#cashew-processing" },
      ),
    },
    {
      slug: "community-health-centres",
      date: "",
      author: "",
      seoTitle: "",
      seoDescription: "",
      category: "ESG",
      title: "Health centres that have served over 1.7 million people",
      summary: "The group's primary healthcare centres put women and children first.",
      picture: pictures.healthTalk,
      blocks: text(
        [
          "The group's primary healthcare centres, including G. D. Chanrai Memorial Hospital in Yola and G. K. Chanrai Memorial Hospital in Zaria, have served over 1.7 million people.",
          "The centres focus on women and children, including malnourished children, with care before and after birth.",
          "We also support Indo Eye Care in Lagos and Abuja Eye Hospital in Abuja.",
          "Blood donation drives and revived healthcare centres help to build healthier communities.",
        ],
        { label: "ESG", href: "/esg" },
      ),
    },
  ],
};

export const newsLinks: Link[] = news.articles.length ? [{ label: news.title, href: "/news" }] : [];
