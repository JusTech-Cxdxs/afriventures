import type { Metadata } from "next";
import { applyTheme } from "@/lib/theme";
import { display, text } from "../fonts";
import "@fontsource-variable/archivo/standard.css";
import "../globals.css";
import "./admin.css";

export const metadata: Metadata = { title: { default: "Admin | Afri Ventures", template: "%s | Admin | Afri Ventures" }, robots: { index: false, follow: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={`${display.variable} ${text.variable}`} data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `(${applyTheme.toString()})()` }} />
      </head>
      <body className="admin">{children}</body>
    </html>
  );
}
