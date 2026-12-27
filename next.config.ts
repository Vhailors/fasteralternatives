import type { NextConfig } from "next";

// Pages are static files, so an inline script cannot carry a fresh nonce for each visit: Next.js's own
// inline scripts and the widths of the bars need 'unsafe-inline'. Forms lead to GitHub, and the contact
// panel's messages and the visit counts go to raijuna.com. Everything else comes from the site itself.
const POLICY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self' https://www.raijuna.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https://github.com",
  "frame-ancestors 'none'",
].join("; ");

const HEADERS = [
  { key: "Strict-Transport-Security", value: "max-age=63072000" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
];

const config: NextConfig = {
  poweredByHeader: false,
  redirects: async () => [{ source: "/faster-than/rust", destination: "/languages/jobs/related-posts-all-cores", permanent: false }],
  images: { unoptimized: true },
  // A development server needs eval and a socket, so it goes without the policy.
  headers: async () => [
    { source: "/:path*", headers: process.env.NODE_ENV === "production" ? [{ key: "Content-Security-Policy", value: POLICY }, ...HEADERS] : HEADERS },
    // Search engines should find the site under its own name only, never under an address of the host.
    { source: "/:path*", has: [{ type: "host", value: ".*\\.vercel\\.app" }], headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
  ],
};

export default config;
