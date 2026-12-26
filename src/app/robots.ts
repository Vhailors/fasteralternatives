import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/site";

/** Search engines and AI crawlers may read all of it. The named ones look for a rule of their own. */
const CRAWLERS = ["*", "GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot-Extended", "CCBot"];

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: CRAWLERS, allow: "/" }, sitemap: `${SITE_URL}/sitemap.xml` };
}
