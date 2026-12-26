type Network = "bluesky" | "x" | "linkedin" | "youtube" | "instagram" | "tiktok" | "devto";

type Arrival =
  | { from: "social"; network?: Network }
  | { from: "search" | "ai" | "other" | "direct" | "inside" };

// Match a complete tag, Android package or domain suffix. Only the fixed label leaves the browser.
const NETWORKS: readonly [RegExp, Network][] = [
  [/(^|\.)bsky\.app$|^(bluesky|bsky)$/, "bluesky"],
  [/(^|\.)(x\.com|twitter\.com|t\.co)$|^(x|twitter|com\.twitter\.android)$/, "x"],
  [/(^|\.)(linkedin\.com|lnkd\.in)$|^(linkedin|com\.linkedin\.android)$/, "linkedin"],
  [/(^|\.)(youtube\.com|youtu\.be)$|^(youtube|com\.google\.android\.youtube)$/, "youtube"],
  [/(^|\.)instagram\.com$|^(instagram|ig|com\.instagram\.android)$/, "instagram"],
  [/(^|\.)tiktok\.com$|^(tiktok|com\.zhiliaoapp\.musically)$/, "tiktok"],
  [/(^|\.)dev\.to$|^devto$/, "devto"],
];

// Read before SEARCH: some assistants live under a search engine's name.
const AI = ["chatgpt.com", "chat.openai.com", "claude.ai", "perplexity.ai", "gemini.google.com", "copilot.microsoft.com", "copilot.com", "grok.com", "deepseek.com", "chat.mistral.ai", "meta.ai", "poe.com", "you.com", "phind.com"];

const SEARCH = ["bing.com", "duckduckgo.com", "search.yahoo.com", "search.brave.com", "ecosia.org", "startpage.com", "qwant.com", "kagi.com", "baidu.com"];

/** These two have an address for each country. Their other services, such as mail, are not search. */
const SEARCH_BY_COUNTRY = /^(www\.)?(google|yandex)(\.[a-z]{2,3}){1,2}$/;

const SOCIAL = ["reddit.com", "news.ycombinator.com", "lobste.rs", "facebook.com", "threads.net", "threads.com", "mastodon.social", "pinterest.com", "discord.com", "t.me", "tumblr.com", "vk.com"];

const SOCIAL_TAG = /^(facebook|fb|threads|reddit|pinterest|mastodon|discord|telegram|hackernews|com\.reddit\.frontpage)$/;

const isOn = (host: string, sites: readonly string[]) => sites.some((site) => host === site || host.endsWith(`.${site}`));

function classify(name: string): Arrival | undefined {
  const network = NETWORKS.find(([pattern]) => pattern.test(name))?.[1];

  if (network) return { from: "social", network };

  if (isOn(name, SOCIAL) || SOCIAL_TAG.test(name)) return { from: "social" };

  if (isOn(name, AI) || name === "openai") return { from: "ai" };

  if (isOn(name, SEARCH) || SEARCH_BY_COUNTRY.test(name)) return { from: "search" };
}

export function visitSource(referrer: string, ownHost: string, search: string): Arrival {
  const host = URL.canParse(referrer) ? new URL(referrer).hostname.toLowerCase() : "";

  if (host === ownHost) return { from: "inside" };

  const tag = new URLSearchParams(search).get("utm_source");

  return (tag && classify(tag.toLowerCase())) || classify(host) || { from: host ? "other" : "direct" };
}
