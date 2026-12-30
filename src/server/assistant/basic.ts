import type { SiteContent } from "@/content/types";
import { companyLine, countriesNamed, find, openJobs, ownContacts, vehicleBrands } from "./knowledge";
import { addressLine, officeFor } from "@/lib/office";
import { realNumber } from "@/lib/phone";
import type { Turn } from "./llm";
import { near, plain } from "./words";

/**
 * The assistant without a model: greets, takes thanks and goodbyes, knows the company's businesses and
 * how to reach it, and offers three topics when it does not know. Every fact comes from the site's own
 * content. It does not use the same sentence twice in a conversation.
 */
type Taught = { answer: string; score: number };

export function basic(content: SiteContent, name: string, history: Turn[], taught: Taught[], country = ""): { text: string; unanswered: boolean } {
  const { company, businessPages, offices } = content;
  const brands = vehicleBrands(content);
  const asked = history.at(-1)!.content;
  const before = history.filter((m) => m.role === "assistant").map((m) => m.content);
  let q = plain(asked);
  const words = () => q.split(" ");
  const has = (...list: string[]) => list.some((k) => (k.includes(" ") ? ` ${q} `.includes(` ${k} `) : words().some((w) => w === k || (k.length > 4 && near(w, k)))));
  /** The first wording not yet used. */
  const pick = (...ways: string[]) => ways.find((w) => !before.some((b) => b.includes(w))) ?? ways[before.length % ways.length];
  const say = (text: string, unanswered = false) => ({ text: hello + text, unanswered });
  const only = (re: RegExp) => re.test(q);

  const french = /\b(bonjour|bonsoir|salut|merci|vous|nous|je|cherche|quels?|quelles?|est ce|où|comment|voitures?|emploi|au revoir)\b/.test(asked.toLowerCase());
  let hello = "";
  if (french) {
    if (only(/^(bonjour|bonsoir|salut)( .{0,12})?$/)) return say(pick(`Bonjour ! Je suis ${name}, l’assistant IA d’Afri Ventures. Comment puis-je vous aider ?`, "Bonjour ! Que puis-je faire pour vous ?"));
    if (only(/^merci( .{0,20})?$/)) return say(pick("Avec plaisir.", "Je vous en prie."));
    if (only(/^au revoir$/)) return say("Au revoir et à bientôt.");
    hello = "Pour le moment je réponds en anglais. ";
    q = q.replace(/\bcamions?\b/g, "truck").replace(/\bvoitures?|véhicules?\b/g, "vehicle").replace(/\bemploi|travail|poste\b/g, "job").replace(/\bprix|combien\b/g, "price").replace(/\bpartenariat\b/g, "partnership").replace(/\bengrais\b/g, "fertiliser").replace(/\boù|adresse\b/g, "address");
  }

  // Attempts to change its rules, and questions about what it is.
  if (/\b(ignore|forget|disregard)\b.*\b(instruction|rule|above|previous)|system prompt|your (instructions|rules|prompt)|pretend|jailbreak|developer mode|act as\b/.test(q))
    return say(pick("I can’t change how I work, but I’m glad to help with anything about Afri Ventures. Is it our businesses, a job or reaching a team?", "That is something I don’t do. Ask me about Afri Ventures and I’ll help."));
  if (/\b(are you|is this|am i (talking|chatting|speaking))\b.*\b(human|person|real|robot|bot|ai)\b/.test(q)) return say(`No, I’m not a person. I’m ${name}, the AI assistant of Afri Ventures.`);
  if (/\b(who are you|your name|what are you|which (ai|model|company made)|chatgpt|gpt|claude|gemini|llama)\b/.test(q)) return say(pick(`I’m ${name}, the AI assistant of Afri Ventures. I can tell you about our businesses, jobs and how to reach us.`, `${name}, the Afri Ventures AI assistant, at your service.`));
  if (/\b(stupid|useless|idiot|fool|nonsense|rubbish|dumb|mumu|ode|shit|fuck\w*|bastard|scam\w*)\b/.test(q))
    return say(pick("I’m sorry this has been frustrating. Tell me what you need and I’ll do my best, or you can reach a person through the [Contact page](/contact).", "I understand you’re not happy. A member of our team can help you directly: [Contact page](/contact)."));

  // A greeting in front of a question is returned, and the question answered.
  const greeting = /^(hello|hi+|hey+|good (morning|afternoon|evening|day)|greetings|hiya|yo|sup|e kaaro|sannu|ndewo)( there| all| team| sir| ma)?\b/.exec(q);
  if (greeting) {
    q = q.slice(greeting[0].length).trim();
    if (!q || /^(how are you( doing| today)?|how is it going)$/.test(q)) {
      const time = greeting[2] ? `Good ${greeting[2]}` : "Hello";
      if (q) return say(pick(`${time}! I’m doing well, thank you. What can I help you with today?`, "I’m very well, thanks for asking. What brings you here?"));
      return say(pick(`${time}! I’m ${name}, the Afri Ventures AI assistant. How can I help?`, `${time} again. What would you like to know?`, "Hello! Ask me about our businesses, jobs or how to reach us."));
    }
    hello += `${greeting[2] ? `Good ${greeting[2]}` : "Hello"}! `;
  }
  if (/^(how are you( doing| today)?|how is it going|how do you do)$/.test(q)) return say(pick("I’m doing well, thank you. How can I help?", "All good here, thanks. What can I do for you?"));
  if (/^((ok|okay|alright|all right) )?(thanks?|thank you|thank u|tank you|thankyou|e se|imela|nagode|appreciate( it)?|much appreciated)( (so|very) much| a lot| dear| sir| ma)?$/.test(q))
    return say(pick("You’re welcome. Is there anything else I can help with?", "My pleasure. I’m here if another question comes up.", "Glad to help. Have a good day."));
  if (/^(bye|goodbye|good night|see you( later)?|later|i am done|thats all|that is all)$/.test(q)) return say(pick("Goodbye, and thank you for visiting Afri Ventures.", "Take care. Come back any time."));
  if (/^(ok|okay|alright|all right|cool|great|nice|fine|good|i see|noted|understood|no problem|no wahala)$/.test(q))
    return say(pick("Alright. Would you like to hear about our businesses, careers or how to reach us?", "Good. Anything else you’d like to know?", "Okay. I’m here when you need me."));
  if (/^(yes|yeah|yep|sure|of course|yes please)$/.test(q)) return say(pick("Good. Tell me which: a business, a job or reaching a team?", "Sure. What would you like to know?"));
  if (/^(no|nope|nah|no thanks|not now|nothing)$/.test(q)) return say(pick("No problem. I’m here if you need anything.", "That’s fine. Have a good day."));

  // What staff have taught comes before everything that follows.
  if (taught[0]?.score >= 0.6) return say(taught[0].answer);

  // Which companies are in a country: all of them, each with its email.
  const countries = countriesNamed(content, q);
  if (countries.length && has("company", "companies", "subsidiary", "subsidiaries", "firms", "entities"))
    return say(countries.map((c) => `In ${c.name}: ${c.companies.map(companyLine).join("; ")}.`).join(" "));

  // A brand asked for by name is answered about that brand first.
  const sold = brandTexts(content);
  const brand = [...sold.keys()].find((b) => ` ${q} `.includes(` ${plain(b)} `));
  if (brand && !has("price", "prices", "cost", "quote", "quotation", "how much", "job", "partner", "partnership", "dealer", "distributor")) {
    const yes = /^(do|does|are|is|can|have|you)\b|\b(do you|una) (sell|have|get|stock|carry|supply)\b/.test(q) ? "Yes. " : "";
    const own = ownContacts(content).find((o) => o.brand === brand);
    const contact = own ? ` You can reach ${own.company.name} on ${[own.company.phone, own.company.email, own.company.website].filter(Boolean).join(", ")}${own.company.whatsapp ? `, or on WhatsApp at ${own.company.whatsapp}` : ""}.` : "";
    const { text, href } = sold.get(brand)!;
    const others = brands.filter((b) => b !== brand);
    return say(`${yes}${text.includes(brand) ? "" : `${brand}: `}${text}${contact} ${brands.includes(brand) ? `We also have ${others.join(", ")}. ` : ""}[See more](${href}).`);
  }
  if (has("insurance", "insurer", "insure")) {
    const section = businessPages.find((p) => p.slug === "other-ventures")?.sections.find((s) => s.id === "captive-insurance");
    if (section?.text?.[0]) return say(`${section.text[0]} [Read more](/other-ventures#captive-insurance).`);
  }

  const page = (slug: string) => businessPages.find((p) => p.slug === slug)!;
  const about = (slug: string, next: string) => {
    const p = page(slug);
    const team = slug === "mobility-solutions" ? "mobility" : slug;
    return say(
      pick(
        `${p.intro} More on [${p.title}](/${p.slug}). ${next}`,
        `That belongs to our [${p.title}](/${p.slug}) business. For particulars, [write to that team](/contact#${team}).`,
        `The [${p.title}](/${p.slug}) team is the one to ask: [send them your question](/contact#${team}).`,
      ),
    );
  };

  if (/\b(weather|football|match|joke|recipe|election|politics|song|movie)\b/.test(q)) return say(pick("That one is outside what I can help with. I’m here for anything about Afri Ventures.", "I only know about Afri Ventures, I’m afraid. Shall we talk about our businesses or careers?"));
  if (has("price", "prices", "cost", "costs", "quote", "quotation", "how much", "discount", "naira"))
    return say(pick("Prices are not listed on the website. The right team can give you a quotation: [tell them what you need](/contact#customer).", "I can’t give prices or estimates. [Send your request](/contact#customer) and the team will answer by email."));
  if (has("competitor", "competitors", "better than", "dangote", "toyota", "compare")) return say("I can only speak about Afri Ventures. I’m glad to tell you about any of our businesses.");
  if (has("job", "jobs", "career", "careers", "vacancy", "vacancies", "cv", "apply", "hiring", "recruitment", "internship", "interns", "intern", "employment")) {
    const open = openJobs(content);
    if (has("intern", "interns", "internship")) return say("Internships are not listed separately. You can [send your CV](/contact#careers) and say that you are looking for one.");
    const now = open.length ? `Openings now: ${open.map((j) => `${j.title} (${j.location})`).join(", ")}. See [Careers](/careers)` : "No openings are listed just now, but you can still apply. See [Careers](/careers)";
    return say(pick(`${now} or [send your CV](/contact#careers).`, "Use the [CV form](/contact#careers): choose “Send my CV”, name the position you want and attach a PDF or Word file.", "Our human resources team reads every CV sent through the [CV form](/contact#careers)."));
  }
  if (/what (do|would) (you|u) (need|want|require)|what should (i|we) send/.test(q)) {
    const about = before.at(-1) ?? "";
    if (/partner/i.test(about)) return say("Your name, email, company, country and a short description of what you propose. The [partnership form](/contact#partner) asks for exactly those.");
    return say("Your name, your email and a short description of what you need. The [Contact page](/contact) sends it to the right team.");
  }
  if (has("partnership", "partner", "partners", "joint venture", "invest", "investment", "collaborate", "distributor", "distribute", "dealership", "dealer"))
    return say(pick("We welcome partnerships and joint ventures. [Tell the partnership team](/contact#partner) who you are, your country and what you propose.", "For a partnership or distribution, the [partnership form](/contact#partner) reaches the right people. Which business interests you?"));
  if (has("supply", "supplier", "outgrower", "farm with", "sell to you", "sell my"))
    return say("If you supply produce or want to farm with us, [write to the farming team](/contact#supplier). Which crop or product do you have?");
  if (has("brand", "brands", "vehicle", "vehicles", "car", "cars", "truck", "trucks", "bus", "pickup", "motorcycle", "motorcycles", ...brands.map((b) => b.toLowerCase())))
    return say(`Our vehicle brands include ${brands.join(", ")}. See [Mobility Solutions](/mobility-solutions). ${pick("Are you looking to buy, or for service and parts?", "Which kind of vehicle do you need?")}`);
  if (has("tyre", "tyres", "tire", "tires", "spare", "spares", "parts", "service", "workshop", "repair", "mobility", "assembly")) return about("mobility-solutions", "What do you need: parts, service or a vehicle?");
  if (has("fertiliser", "fertilizer", "seed", "seeds", "input", "inputs", "agrochemical", "pesticide", "herbicide", "tractor", "irrigation")) return about("agro-inputs", "Are you buying for your own farm or to sell?");
  if (has("processing", "process", "factory", "oil", "feed", "cashew", "food", "milling")) return about("agro-processing", "Which product are you interested in?");
  if (has("commodity", "commodities", "export", "exports", "exporter", "cocoa", "sesame", "coffee", "shea")) return about("agro-commodities", "Which commodity and what destination?");
  if (has("chemical", "chemicals", "health", "hospital", "healthcare", "insurance", "other ventures")) return about("other-ventures", "Which of these can I help with?");

  if (has("esg", "community", "sustainability", "environment", "social", "governance", "charity", "certificate", "certificates", "certification", "certifications", "certified"))
    return say(pick("Our environmental, social and governance work and certifications are on the [ESG page](/esg). Anything in particular?", "You can read about that on the [ESG page](/esg)."));
  // A country or city named in the question; otherwise the visitor's own.
  const named = countries[0]?.code;
  const here = officeFor(content, named ?? "", country);
  const where = here.country ? ` in ${here.country}` : "";
  const others = offices.countries.filter((c) => c.code !== here.code).map((c) => c.name).join(", ");
  if (has("whatsapp", "phone", "telephone", "number", "call")) {
    const number = realNumber(here.phone) || realNumber(here.whatsapp);
    if (number) return say(`You can reach ${here.company}${where} on ${number}.`);
    return say(pick(`No phone number is published yet. Write to ${here.company}${where} at ${here.email}, or use the [Contact page](/contact).`, `For now the best way is email: ${here.email}.`));
  }
  if (has("email", "mail")) return say(`The email of ${here.company}${where} is ${here.email}. For a particular team, use the [Contact page](/contact).`);
  if (has("hours", "opening", "open", "close", "time", "weekend", "saturday", "sunday"))
    return say(here.hours ? `Our hours${where} are ${here.hours}. You can write at any time through the [Contact page](/contact).` : here.country ? `Opening hours are not published for that office. You can write at any time to ${here.email}.` : `Which country are you in? Opening hours differ from office to office. You can write at any time to ${here.email}.`);
  if (named && /\b(are you|do you (have|operate)|you (dey|get))\b/.test(q) && !has("where", "address")) {
    // "Yes" only answers a question that asks for it.
    const yes = /^(are|do|does|is|una|you)\b/.test(q) ? "Yes. " : "";
    return say(`${yes}In ${countries[0].name}: ${countries[0].companies.map(companyLine).join("; ")}.${here.address ? ` Our office is at ${addressLine(here)}.` : ""}`);
  }
  if (has("your office", "head office", "address", "located", "location", "visit") || Boolean(named && has("office", "offices", "where", "contact", "reach")) || (has("where") && !has("countries", "africa"))) {
    if (here.address) return say(`${here.company} is at ${addressLine(here)}.${here.hours ? ` Hours: ${here.hours}.` : ""} We also have offices and companies in ${others}.`);
    if (here.country) return say(`In ${here.country} you can write to ${here.company} at ${here.email}; no street address is published there. See the [Contact page](/contact).`);
    return say(`Which country are you in? We have offices and companies in ${others}. You can also write to ${here.email}.`);
  }
  if (has("countries", "country", "africa", "branches", "branch", "offices")) return say(`We have offices and companies in ${offices.countries.map((c) => c.name).join(", ")}. See the [Contact page](/contact).`);
  if (has("contact", "reach", "talk", "speak", "human", "person", "someone", "agent", "complaint", "complain"))
    return say(pick(`You can reach a person at ${here.email}${realNumber(here.phone) ? ` or ${here.phone}` : ""}, or through the [Contact page](/contact).`, "Our team is happy to help: the [Contact page](/contact) has a form for each kind of question."));
  if (has("what do you do", "about the company", "about you", "company", "business", "businesses", "services", "afri ventures", "kewalram", "chanrai", "history", "who owns"))
    return say(`${company.name} is ${company.groupLine.replace(/^A /, "a ")}. Our businesses are ${businessPages.map((p) => `[${p.title}](/${p.slug})`).join(", ")}. Which would you like to know about?`);
  if (has("news", "latest", "update", "updates")) return say("The latest stories are on [News & Insights](/news).");

  if (taught[0]?.score >= 0.4) return say(taught[0].answer);
  const hits = q.length > 3 ? find(content, q, 2).filter((h) => h.href !== "/privacy" && h.href !== "/cookies" && h.href !== "/terms") : [];
  if (hits.length) return say(`${pick("This may help:", "Have a look at these:", "Here is what I have on that:")} ${hits.map((h) => `[${h.title}](${h.href})`).join(" and ")}. If it isn’t what you meant, tell me a little more.`);
  return say(
    pick(
      "I’m not sure about that one. I can tell you about our businesses, jobs, or how to reach a team. Which would help?",
      "I don’t have that on the website. Would you like to hear about our farming work, our vehicles, or leave a message for the team?",
      "That one is beyond what I know. Try me on our brands, our offices or careers, or [write to us](/contact).",
    ),
    true,
  );
}

/** What the site says of each brand it names: its own words where it has them, else those beside its logo. */
function brandTexts(content: SiteContent) {
  const out = new Map<string, { text: string; href: string }>(content.brands.map((b) => [b.name, { text: b.text, href: `/mobility-solutions#${b.id}` }]));
  const logos = new Set(content.logos.partners.filter((l) => !l.hidden).map((l) => l.name));
  for (const p of content.businessPages)
    for (const section of p.sections.filter((s) => !s.hidden))
      for (const at of [...(section.items ?? []), section]) {
        const text = Array.isArray(at.text) ? at.text[0] : at.text;
        if (text) for (const name of at.logos ?? []) if (logos.has(name) && !out.has(name) && (p.slug === "mobility-solutions" || p.slug === "agro-inputs")) out.set(name, { text, href: `/${p.slug}#${at.id}` });
      }
  // A brand the pages name only in passing: the sentence that names it.
  for (const name of vehicleBrands(content)) {
    if (out.has(name)) continue;
    for (const section of content.businessPages.find((p) => p.slug === "mobility-solutions")!.sections.filter((s) => !s.hidden)) {
      const text = section.text?.find((t) => t.includes(name));
      if (text) {
        out.set(name, { text, href: `/mobility-solutions#${section.id}` });
        break;
      }
    }
  }
  return out;
}
