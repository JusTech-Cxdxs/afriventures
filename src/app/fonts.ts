import localFont from "next/font/local";

export const display = localFont({
  // Headings use one weight only, which keeps the file small.
  src: "../../node_modules/@fontsource/source-serif-4/files/source-serif-4-latin-500-normal.woff2",
  variable: "--font-display",
  weight: "500",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

export const text = localFont({
  src: "../../node_modules/@fontsource-variable/public-sans/files/public-sans-latin-wght-normal.woff2",
  variable: "--font-text",
  weight: "100 900",
  display: "swap",
});
