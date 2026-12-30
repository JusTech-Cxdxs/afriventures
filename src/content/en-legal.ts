import type { LegalPage } from "./types";

// Privacy, Cookies and Terms, written for this website as it works today.

const updated = "Last updated December 2026";

export const legalPages: LegalPage[] = [
  {
    slug: "privacy",
    title: "Privacy notice",
    description: "How this website treats information about its visitors.",
    updated,
    sections: [
      {
        title: "What this website collects",
        text: [
          "This website runs no advertising or tracking tools and has no sign-up for visitors. To show the office nearest to you, the country of your connection is read when you open the contact page or the assistant. Nothing else about your connection is kept.",
          "As with any website, the servers that deliver it record technical details of each request, such as the address of your connection, the page asked for and the time. These records are used to keep the site running and secure.",
        ],
      },
      { title: "When you write to us", text: ["If you email us or use the contact form, we receive your email address and whatever you choose to tell us. We use it to answer you and to pass your message to the right team. Messages sent with the form, and a CV if you attach one, are stored privately on our website’s server and seen only by the team that handles them and the site’s administrators. A CV is deleted {months} months after it is sent."] },
      { title: "The assistant on this website", text: ["{assistant} is an AI assistant, not a person. What you write to it is processed by a service provider on our behalf to answer you, and the conversation is kept for {days} days, then deleted. If you ask it to send an enquiry, the enquiry and the conversation go to the team that handles it. Please do not write anything private that is not needed."] },
      { title: "Videos and other websites", text: ["Our corporate video is fetched from a separate server only when you press play. Links to our brand websites take you to sites with their own privacy terms."] },
      { title: "Your choices", text: ["You may ask what we hold about you, ask us to correct it or ask us to delete it. Write to africa@afriventures.com."] },
    ],
  },
  {
    slug: "cookies",
    title: "Cookie notice",
    description: "What this website keeps on your device, and how to change your choice.",
    updated,
    sections: [
      {
        title: "What is kept on your device",
        text: [
          "This website sets no cookies of its own. It keeps two small notes in your browser's storage, and neither is sent to advertisers.",
          "Your colour mode: light, dark or the same as your device, so pages look the way you chose.",
          "Your cookie choice: accepted or rejected, so we do not ask you again.",
        ],
      },
      { title: "Visit counting", text: ["If you accept, we may count visits (pages viewed, country, type of device and where the visit came from) to improve the website. If you reject, or make no choice, nothing optional is stored."] },
      { title: "Changing your choice", text: ["Use Cookie settings at the foot of any page. You can also clear what is stored through your browser."] },
    ],
  },
  {
    slug: "terms",
    title: "Terms of use",
    description: "The terms on which you may use the Afri Ventures website.",
    updated,
    sections: [
      { title: "Using this website", text: ["You may read and share these pages for your own information. Please do not disrupt the website or try to reach parts of it that are not meant for visitors."] },
      { title: "Information on these pages", text: ["The pages describe Afri Ventures and its businesses in general terms and may change. They are not an offer or a contract. Please confirm products, availability and terms with our team before you rely on them."] },
      { title: "Names, pictures and films", text: ["The words, pictures, films and logos here belong to Afri Ventures, the Kewalram Chanrai Group or their partners. Do not reuse them without written permission."] },
      { title: "Other websites", text: ["Links to other websites are offered for convenience. Their owners are responsible for what they publish."] },
      { title: "Questions", text: ["Write to africa@afriventures.com."] },
    ],
  },
];
