"use client";
import { useEffect, useRef } from "react";
import { clean } from "@/lib/article";

/** What was pasted, taken apart into blocks an article understands. */
export type Pasted = { type: "paragraph"; html: string } | { type: "heading"; text: string } | { type: "list"; ordered: boolean; items: string[] } | { type: "quote"; html: string; by: string };

/** Text from Word, a web page or a plain file, with its clutter left behind. */
export function fromPaste(html: string, text: string): Pasted[] {
  if (!html) return text.split(/\r?\n\s*\r?\n|\r?\n/).filter((t) => t.trim()).map((t) => ({ type: "paragraph", html: clean(t.trim().replace(/&/g, "&amp;").replace(/</g, "&lt;")) }));
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc.querySelectorAll("style, script, meta, link, xml, title").forEach((e) => e.remove());
  const out: Pasted[] = [];
  let run = "";
  const flush = () => {
    const value = clean(run).replace(/^(\s|<br>|&nbsp;)+|(\s|<br>|&nbsp;)+$/g, "");
    if (value) out.push({ type: "paragraph", html: value });
    run = "";
  };
  const inner = (e: Element) => clean(e.innerHTML.replace(/\s*\n\s*/g, " ")).trim();
  const item = (value: string, ordered: boolean) => {
    const last = out.at(-1);
    if (last?.type === "list" && last.ordered === ordered) last.items.push(value);
    else out.push({ type: "list", ordered, items: [value] });
  };
  const walk = (node: Node) => {
    for (const child of node.childNodes) {
      if (child.nodeType === Node.TEXT_NODE) {
        run += (child.textContent ?? "").replace(/\s+/g, " ").replace(/&/g, "&amp;").replace(/</g, "&lt;");
        continue;
      }
      if (!(child instanceof Element)) continue;
      const tag = child.tagName.toLowerCase();
      // Word writes its lists as paragraphs with the bullet typed in front.
      const wordList = tag === "p" && /MsoList/i.test(child.className);
      if (/^h[1-6]$/.test(tag)) {
        flush();
        const words = child.textContent?.trim();
        if (words) out.push({ type: "heading", text: words });
      } else if (tag === "li" || wordList) {
        flush();
        const marker = wordList ? child.querySelector('[style*="mso-list:Ignore" i], [style*="mso-list: Ignore" i]') : null;
        const ordered = wordList ? /^\s*(\d+|[a-z])[.)]/i.test(marker?.textContent ?? child.textContent ?? "") : child.parentElement?.tagName === "OL";
        marker?.remove();
        const value = inner(child).replace(/^([•·o§\-–]|\d+[.)])(\s|&nbsp;)+/, "");
        if (value) item(value, ordered);
      } else if (tag === "blockquote") {
        flush();
        out.push({ type: "quote", html: inner(child), by: "" });
      } else if (tag === "p" || (tag === "div" && !child.querySelector("p, div, ul, ol, h1, h2, h3, table"))) {
        flush();
        run = child.innerHTML.replace(/\s*\n\s*/g, " ");
        flush();
      } else if (["b", "strong", "i", "em", "a", "br", "span"].includes(tag)) {
        run += child.outerHTML;
      } else {
        walk(child);
        if (["tr", "table", "ul", "ol"].includes(tag)) flush();
      }
    }
  };
  walk(doc.body);
  flush();
  return out;
}

/** A box for words with bold, italic and links. */
export function RichText({ value, label, change, paste }: { value: string; label: string; change: (html: string) => void; paste?: (blocks: Pasted[]) => void }) {
  const box = useRef<HTMLDivElement>(null);
  // Filled once: writing to it while someone types would move the cursor.
  useEffect(() => {
    box.current!.innerHTML = value;
  }, []);
  const read = () => change(clean(box.current!.innerHTML.replace(/<div><br\s*\/?><\/div>/gi, "<br>").replace(/<div>/gi, "<br>").replace(/<\/div>/gi, "")));
  const command = (name: string, argument?: string) => {
    box.current!.focus();
    document.execCommand(name, false, argument);
    read();
  };
  const link = () => {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || !box.current!.contains(selection.anchorNode)) return alert("Select the words to link first.");
    const range = selection.getRangeAt(0).cloneRange();
    const href = prompt("Link address: https://… or a page of this site such as /contact", "https://")?.trim();
    if (!href || href === "https://") return;
    selection.removeAllRanges();
    selection.addRange(range);
    command("createLink", href);
  };
  const keep = (e: React.MouseEvent) => e.preventDefault();
  return (
    <div style={{ display: "grid", gap: "0.35rem", minWidth: 0 }}>
      <div className="tools actions">
        <button type="button" className="button quiet" aria-label="Bold" onMouseDown={keep} onClick={() => command("bold")}><b>B</b></button>
        <button type="button" className="button quiet" aria-label="Italic" onMouseDown={keep} onClick={() => command("italic")}><i>I</i></button>
        <button type="button" className="button quiet" onMouseDown={keep} onClick={link}>Link</button>
        <button type="button" className="button quiet" onMouseDown={keep} onClick={() => command("unlink")}>Remove link</button>
      </div>
      <div
        ref={box}
        className="rich"
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline
        aria-label={label}
        onInput={read}
        onKeyDown={(e) => {
          if (e.key !== "Enter") return;
          e.preventDefault();
          command("insertLineBreak");
        }}
        onPaste={(e) => {
          e.preventDefault();
          const blocks = fromPaste(e.clipboardData.getData("text/html"), e.clipboardData.getData("text/plain"));
          if (!blocks.length) return;
          if (blocks.length > 1 && paste) {
            const [first, ...rest] = blocks;
            if (first.type === "paragraph") command("insertHTML", first.html);
            paste(first.type === "paragraph" ? rest : blocks);
          } else command("insertHTML", blocks.map((b) => (b.type === "list" ? b.items.join("<br>") : b.type === "heading" ? b.text.replace(/</g, "&lt;") : b.html)).join("<br>"));
        }}
      />
    </div>
  );
}
