/** The groups raijuna.com's counter knows. `inside` is another page of this site. */
export type VisitSource = "search" | "ai" | "social" | "other" | "direct" | "inside";

// Read before SEARCH: some assistants live under a search engine's name.
const AI = ["chatgpt.com", "chat.openai.com", "claude.ai", "perplexity.ai", "gemini.google.com", "copilot.microsoft.com", "copilot.com", "grok.com", "deepseek.com", "chat.mistral.ai", "meta.ai", "poe.com", "you.com", "phind.com"];

const SEARCH = ["bing.com", "duckduckgo.com", "search.yahoo.com", "search.brave.com", "ecosia.org", "startpage.com", "qwant.com", "kagi.com", "baidu.com"];

/** These two have an address for each country. Their other services, such as mail, are not search. */
const SEARCH_BY_COUNTRY = /^(www\.)?(google|yandex)(\.[a-z]{2,3}){1,2}$/;

const SOCIAL = [
  "x.com",
  "twitter.com",
  "t.co",
  "reddit.com",
  "news.ycombinator.com",
  "lobste.rs",
  "linkedin.com",
  "lnkd.in",
  "facebook.com",
  "instagram.com",
  "threads.net",
  "threads.com",
  "bsky.app",
  "mastodon.social",
  "youtube.com",
  "tiktok.com",
  "pinterest.com",
  "discord.com",
  "t.me",
];

const isOn = (host: string, sites: readonly string[]) => sites.some((site) => host === site || host.endsWith(`.${site}`));

export function visitSource(referrer: string, ownHost: string): VisitSource {
  if (!URL.canParse(referrer)) return "direct";
  const host = new URL(referrer).hostname;

  if (host === ownHost) return "inside";

  if (isOn(host, AI)) return "ai";

  if (isOn(host, SEARCH) || SEARCH_BY_COUNTRY.test(host)) return "search";

  return isOn(host, SOCIAL) ? "social" : "other";
}
