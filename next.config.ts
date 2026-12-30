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

// These tables do not establish a shared run. Send old links to the withdrawal notice.
const withdrawn = [
  "/kind/servers",
  "/faster-than/node-js",
  "/faster-than/express",
  "/faster-than/flask",
  "/faster-than/spring-boot",
  "/languages/asp-net-core",
  "/languages/fulmine-js",
  "/languages/morojs",
  "/languages/jobs/html-page-from-a-database",
  "/languages/jobs/static-files-over-tls",
  "/languages/jobs/uneven-load-64-000-connections",
  "/languages/jobs/http-3-requests",
  "/languages/jobs/gateway-over-http-2",
  "/languages/jobs/gateway-over-http-3",
  "/languages/jobs/production-stack",
  "/languages/jobs/static-files-over-http-3",
  "/languages/jobs/slow-replies-32-000-connections",
  "/languages/jobs/database-queries",
  "/languages/jobs/http-1-1-requests",
  "/languages/jobs/http-2-requests-over-tls",
  "/languages/jobs/http-2-requests-no-tls",
  "/languages/jobs/json-over-http",
  "/languages/jobs/compressed-json",
  "/languages/jobs/json-over-http-2-no-tls",
  "/languages/jobs/json-over-tls",
  "/languages/jobs/static-files-over-http-2",
  "/languages/jobs/websocket-echo",
  "/languages/jobs/websocket-echo-pipelined",
  "/languages/jobs/grpc-calls",
  "/languages/jobs/grpc-calls-over-tls",
  "/languages/jobs/binary-trees",
  "/languages/jobs/fannkuch-benchmarks-game",
  "/languages/jobs/dna-sequence-counting",
  "/languages/jobs/mandelbrot-benchmarks-game",
  "/languages/jobs/n-body-benchmarks-game",
  "/languages/jobs/dna-reverse-complement",
  "/languages/jobs/spectral-norm-benchmarks-game",
  "/languages/jobs/dna-sequence-writing",
  "/languages/jobs/digits-of-pi",
  "/languages/jobs/dna-regex-matching",
  "/languages/jobs/related-posts-one-core",
  "/languages/jobs/related-posts-all-cores",
];

const config: NextConfig = {
  poweredByHeader: false,
  redirects: async () => [
    { source: "/faster-than/rust", destination: "/languages", permanent: false },
    ...withdrawn.map((source) => ({ source, destination: "/rules#withdrawn", permanent: true })),
  ],
  images: { unoptimized: true },
  // A development server needs eval and a socket, so it goes without the policy.
  headers: async () => [
    { source: "/:path*", headers: process.env.NODE_ENV === "production" ? [{ key: "Content-Security-Policy", value: POLICY }, ...HEADERS] : HEADERS },
    // Search engines should find the site under its own name only, never under an address of the host.
    { source: "/:path*", has: [{ type: "host", value: ".*\\.vercel\\.app" }], headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
  ],
};

export default config;
