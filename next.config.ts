import type { NextConfig } from "next";

const dev = process.env.NODE_ENV !== "production";

// Public pages are built ahead of time, so there is no per-request nonce: Next.js needs its own
// inline scripts allowed. Nothing typed by a visitor is ever printed on these pages.
// Google Translate is loaded only when a visitor picks a language; its addresses are allowed for that.
const google = "https://translate.google.com https://translate.googleapis.com https://translate-pa.googleapis.com https://www.gstatic.com https://www.google.com";

const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' ${google}${dev ? " 'unsafe-eval'" : ""}`,
  `style-src 'self' 'unsafe-inline' ${google}`,
  `img-src 'self' data: blob: ${google} https://fonts.gstatic.com`,
  "font-src 'self'",
  "media-src 'self' https:", // the corporate film's address is a setting
  `connect-src 'self' ${google}${dev ? " ws:" : ""}`,
  `frame-src 'self' ${google}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const headers = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
  // Hidden from search engines until launch.
  ...(process.env.ALLOW_INDEXING === "1" ? [] : [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]),
];

// Addresses on the old website.
const oldPages: [from: string, to: string][] = [
  ["/who-we-are", "/about"],
  ["/joint-ventures", "/other-ventures#joint-ventures"],
  ["/agriculture", "/agro-inputs"],
  ["/automobile", "/mobility-solutions"],
  ["/food-and-fmcg", "/agro-processing"],
  ["/healthcare", "/other-ventures#healthcare"],
  ["/transport", "/mobility-solutions"],
  ["/distributors-for", "/mobility-solutions"],
  ["/csr-healthcare", "/esg#community-health"],
  ["/education", "/esg#social"],
  ["/other-activities", "/other-ventures"],
  ["/people-and-career", "/careers"],
  ["/contact-us", "/contact"],
];

const config: NextConfig = {
  poweredByHeader: false,
  // The styles are small: sending them inside the page saves a round trip on slow networks.
  // The larger limit is for a CV sent with the contact form (kept under the hosting service's own limit).
  experimental: { inlineCss: true, serverActions: { bodySizeLimit: "4.4mb" } },
  // WebP only: at these qualities it keeps fine detail that AVIF smooths away.
  images: { formats: ["image/webp"], qualities: [85, 90] },
  async headers() {
    return [{ source: "/:path*", headers }];
  },
  async redirects() {
    return [
      { source: "/en", destination: "/", permanent: true },
      { source: "/en/:path*", destination: "/:path*", permanent: true },
      ...oldPages.map(([source, destination]) => ({ source, destination, permanent: true })),
    ];
  },
  // English has no prefix: "/" is served from the "en" pages. French and Portuguese will keep theirs.
  async rewrites() {
    return {
      beforeFiles: [],
      afterFiles: [
        { source: "/", destination: "/en" },
        { source: "/:path((?!en$|en/|admin$|admin/|api/|uploads/|[^/]+\\.(?:txt|xml)$|\\.well-known/).*)", destination: "/en/:path" },
      ],
      fallback: [],
    };
  },
};

export default config;
