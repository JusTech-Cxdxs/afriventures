// Whole-page translation by Google Translate. Nothing is fetched from Google until a visitor picks a
// language. The checked French and Portuguese pages will replace it for those two languages.

export const languages: Record<string, string> = {
  en: "English",
  fr: "Français",
  pt: "Português",
  ar: "العربية",
  ha: "Hausa",
  yo: "Yorùbá",
  ig: "Igbo",
  hi: "हिन्दी",
  "zh-CN": "中文",
  es: "Español",
  de: "Deutsch",
};

// Company and brand names stay as they are. Longer names come first.
const names = ["Kewalram Chanrai Group", "Kewalram", "Chanrai Memorial Hospital", "Chanrai Healthcare", "Chanrai", "Afri Ventures", "Afcott Nigeria", "Afcott Cashew", "Afcott Grains", "Afcott", "Sunola Food Park", "Sunola", "Sunseed", "Springfield Agro", "Springfield", "Mahindra & Mahindra", "Mahindra", "Mitsubishi Motors", "Mitsubishi", "CFAO", "Sinotruk", "CNHTC", "Tata", "Hero", "Foton", "Isuzu", "Soueast", "BAIC", "Arcfox", "Omni Auto", "Koncept Autocentre", "Marsh", "Ecocert", "BRCGS", "Bosch", "NGK", "KYB", "Bridgestone", "Firestone"];

export function currentLanguage() {
  const code = document.cookie.match(/(?:^|; )googtrans=\/en\/([^;]+)/)?.[1];
  return code && languages[code] ? code : "en";
}

/** Remembers the choice for a year and reloads the page in it. */
export function setLanguage(code: string) {
  const host = location.hostname;
  // Google may have set the cookie on the parent domain too: clear both before setting it.
  for (const domain of ["", `; domain=${host}`, `; domain=.${host.split(".").slice(-2).join(".")}`]) document.cookie = `googtrans=; Max-Age=0; path=/${domain}`;
  if (code !== "en") document.cookie = `googtrans=/en/${code}; Max-Age=31536000; path=/; SameSite=Lax`;
  location.reload();
}

/** Marks every name in the text so that the translator leaves it alone. */
function keepNames(root: Node) {
  // The spaces beside a name go with it, or the translator drops them.
  const pattern = new RegExp(`\\s?\\b(?:${names.join("|")})\\b\\s?`);
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement?.closest("[translate='no'], .notranslate, script, style") || !pattern.test(n.nodeValue ?? "") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  const found: Text[] = [];
  while (walk.nextNode()) found.push(walk.currentNode as Text);
  for (let text of found) {
    for (let hit = pattern.exec(text.data); hit; hit = pattern.exec(text.data)) {
      const name = text.splitText(hit.index);
      const rest = name.splitText(hit[0].length);
      const keep = document.createElement("span");
      keep.className = "notranslate";
      keep.translate = false;
      name.replaceWith(keep);
      keep.append(name);
      text = rest;
    }
  }
}

// The translator swaps pieces of text for its own. Without this, React stops when it later tries to
// move or remove a piece that is no longer where it left it.
function tolerate() {
  const remove = Node.prototype.removeChild;
  Node.prototype.removeChild = function <T extends Node>(child: T) {
    return child.parentNode === this ? (remove.call(this, child) as T) : child;
  };
  const insert = Node.prototype.insertBefore;
  Node.prototype.insertBefore = function <T extends Node>(node: T, before: Node | null) {
    return insert.call(this, node, before && before.parentNode !== this ? null : before) as T;
  };
}

declare global {
  interface Window {
    startTranslator?: () => void;
    google?: { translate?: { TranslateElement: new (options: object, id: string) => unknown } };
  }
}

export function loadTranslator(code: string) {
  if (document.getElementById("translator-script")) return;
  if (code === "ar") document.documentElement.dir = "rtl";
  tolerate();
  // After the page has settled: names first, then the translator.
  setTimeout(() => {
    keepNames(document.body);
    new MutationObserver((changes) => changes.forEach((c) => c.addedNodes.forEach((n) => n instanceof HTMLElement && n.tagName !== "FONT" && keepNames(n)))).observe(document.body, { childList: true, subtree: true });
    window.startTranslator = () => {
      if (window.google?.translate) new window.google.translate.TranslateElement({ pageLanguage: "en", autoDisplay: false }, "translator");
    };
    const script = document.createElement("script");
    script.id = "translator-script";
    script.src = "https://translate.google.com/translate_a/element.js?cb=startTranslator";
    document.body.append(script);
  }, 300);
}
