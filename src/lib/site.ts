import type { Kind } from "./schema";

export const SITE_NAME = "Faster Alternatives";

export const SITE_URL = "https://fasteralternatives.com";

/** The addresses that count visits. raijuna.com's list holds the same ones, and a preview is on neither. */
export const LIVE_HOSTS: readonly string[] = ["fasteralternatives.com", "fasteralternatives.vercel.app"];

export const DESCRIPTION = "Look up a language, framework or tool you use and see what outruns it: one named job, both times, who timed it, and a link to the run.";

/** Where people add pairs and dispute rows. */
export const REPO_URL = "https://github.com/Vhailors/fasteralternatives";

/** Set to `true` once REPO_URL answers a signed-out stranger. Until then disputes and new pairs go through the contact panel. */
export const REPO_IS_PUBLIC: boolean = true;

/** The terms of the list and of our own timings: data/LICENSE. */
export const DATA_LICENCE = { name: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" } as const;

export const CONTACT_EMAIL = "support@raijuna.com";

export const SUBJECTS = { add: "A new pair", dispute: "A wrong number", other: "Something else" } as const;

export const NOT_AFFILIATED = "Not affiliated with any tool listed.";

/** The two sister sites. A name becomes a link only once its site answers, so set `live` to true that day. */
export const SISTERS = {
  Blood: { name: "builtwithblood.com", url: "https://builtwithblood.com", live: false, says: "Tools rewritten in Blood" },
  Rattle: { name: "madewithrattle.com", url: "https://madewithrattle.com", live: true, says: "Apps built with Rattle" },
} as const;

export type Sister = keyof typeof SISTERS;

/** In the order the front page shows them. `about` completes "Faster alternatives for ...". */
export const KINDS: readonly { kind: Kind; name: string; about: string }[] = [
  { kind: "3d", name: "3D", about: "3D tools" },
  { kind: "languages", name: "Languages", about: "languages, compilers and linkers" },
  { kind: "javascript", name: "JavaScript", about: "JavaScript tools" },
  { kind: "browser", name: "Browser frameworks", about: "browser frameworks" },
  { kind: "python", name: "Python", about: "Python tools" },
  { kind: "servers", name: "Servers", about: "web servers and frameworks" },
  { kind: "command-line", name: "Command line", about: "command-line tools" },
  { kind: "files-and-data", name: "Files and data", about: "file formats and data libraries" },
];

export const TIMED_BY = {
  independent: { short: "An independent run", long: "People who make neither tool ran this test." },
  maker: { short: "Its own maker", long: "The maker of the faster tool, or of the test, ran it. Read it as their claim until someone repeats it." },
  us: { short: "This site", long: "We ran this test ourselves. The script and every number are on the page of the run." },
} as const;
