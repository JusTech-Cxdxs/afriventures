import type { SiteContent } from "./types";

// Companies by country, from material/CONTACTS.md (the company's present website, 29 December 2026).
// The client confirms them before launch; all can be changed in the admin.
export const offices: SiteContent["offices"] = {
  title: "Our offices by country",
  text: "Write to the company nearest to you.",
  countries: [
    {
      code: "NG",
      name: "Nigeria",
      address: "",
      phone: "",
      companies: [
        { name: "Springfield Agro Limited", email: "contactus@springfieldagro.com" },
        { name: "Sunola Foods Limited", email: "contactus@sunola.net" },
        { name: "Sunseed Nigeria Limited", email: "africa@afriventures.com" },
        { name: "Chanrai Nigeria Limited", email: "contactus@chanrainigeria.com" },
        { name: "Asahi Brands Limited", email: "contactus@asahibrands.com" },
        { name: "Tanzanite Limited", email: "contactus@tanzaniteltd.com" },
        { name: "Kewalram Nigeria Limited (Auto)", email: "contactus@kewalramnigeria.com" },
        { name: "Koncept Autocentre Ltd", email: "contactus@konceptautos.com" },
        { name: "Chanrai Healthcare Limited", email: "contactus@chanraihealthcare.com" },
        { name: "Afcott Nigeria Limited", email: "contactus@afcott.com" },
      ],
    },
    {
      code: "CM",
      name: "Cameroon",
      address: "",
      phone: "",
      companies: [
        { name: "Afcott Cameroon Sarl", email: "cameroon@afcott.com" },
      ],
    },
    {
      code: "CI",
      name: "Côte d’Ivoire",
      address: "",
      phone: "",
      companies: [
        { name: "Afcott CI Sarl", email: "ivc@afcott.com" },
      ],
    },
    {
      code: "GH",
      name: "Ghana",
      address: "",
      phone: "",
      companies: [
        { name: "Afcott Ghana Ltd", email: "ghana@afcott.com" },
        { name: "Fish and Feeds Limited", email: "ghana@fishnfeeds.com" },
      ],
    },
    {
      code: "KE",
      name: "Kenya",
      address: "",
      phone: "",
      companies: [
        { name: "Afri Ventures (K) Ltd", email: "kenya@afriventures.com" },
      ],
    },
    {
      code: "TZ",
      name: "Tanzania",
      address: "",
      phone: "",
      companies: [
        { name: "Afri (EA) Limited", email: "tanzania@afriventures.com" },
      ],
    },
    {
      code: "MW",
      name: "Malawi",
      address: "",
      phone: "",
      companies: [
        { name: "Afriventures BLT Ltd", email: "malawi@afriventures.com" },
      ],
    },
    {
      code: "MZ",
      name: "Mozambique",
      address: "",
      phone: "",
      companies: [
        { name: "Afcott Mozambique Lda", email: "mozambique@afcott.com" },
      ],
    },
    {
      code: "ZA",
      name: "South Africa",
      address: "",
      phone: "",
      companies: [
        { name: "Chanrai South Africa Pty Ltd", email: "southafrica@chanrai.com" },
      ],
    },
    {
      code: "AE",
      name: "United Arab Emirates",
      address: "JAFZA View 19, Office 1003, Dubai",
      phone: "",
      companies: [
        { name: "Afri Ventures FZE", email: "dubai@afriventures.com" },
        { name: "Mega Brands FZE", email: "dubai@megabrands.com" },
        { name: "Trinity Ventures FZE", email: "dubai@afriventures.com" },
        { name: "KC Agro Limited", email: "dubai@afriventures.com" },
        { name: "KC Realty Limited", email: "dubai@afriventures.com" },
        { name: "Evershine Ventures Limited", email: "dubai@afriventures.com" },
        { name: "Afri Investments Limited", email: "dubai@afriventures.com" },
        { name: "KC Investments Limited", email: "dubai@afriventures.com" },
        { name: "Afri Foods Limited", email: "dubai@afriventures.com" },
        { name: "Afri Auto Limited", email: "dubai@afriventures.com" },
        { name: "Afri Fisheries Limited", email: "dubai@afriventures.com" },
      ],
    },
    {
      code: "IN",
      name: "India",
      address: "Citi Point, 204/A Wing, JB Nagar, Andheri-Kurla Road, Andheri East, Mumbai 400059",
      phone: "022 45094900",
      companies: [
        { name: "Afri Ventures (India) Pvt Ltd", email: "india@afriventures.com" },
      ],
    },
  ],
};
