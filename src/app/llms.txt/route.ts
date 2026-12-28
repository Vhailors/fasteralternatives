import { ARTICLES } from "@/lib/blog";
import { JOBS, LIST, NAMES, PAIRS, sourceOf, toolUrl } from "@/lib/list";
import { jobSentence, pairOrigin, pairSentence } from "@/lib/sentence";
import { DESCRIPTION, NOT_AFFILIATED, SISTERS, SITE_NAME, SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export function GET() {
  const lines = [
    `# ${SITE_NAME}`,
    "",
    `> ${DESCRIPTION}`,
    "",
    `“Faster” means faster at one named job, in one dated run, never faster in general. A pair needs a lead of at least 5%. ${NOT_AFFILIATED} Last read against its sources on ${LIST.updated}.`,
    "",
    `- [Rules and sources](${SITE_URL}/rules)`,
    `- [Free benchmark dataset and source comparison](${SITE_URL}/dataset)`,
    `- [All data as JSON](${SITE_URL}/data.json)`,
    `- [The pairs as CSV](${SITE_URL}/data.csv)`,
    "",
    "## Faster alternatives",
    "",
    ...PAIRS.map((pair) => `- [Faster alternative to ${pair.replaces.name}](${SITE_URL}${toolUrl(pair)}): ${pairSentence(pair)} ${pairOrigin(pair)} Where it does not win: ${pair.catch}`),
    "",
    "## Languages and frameworks against Rust",
    "",
    ...NAMES.map(({ slug, name, wins }) => `- [Is ${name} faster than Rust?](${SITE_URL}/languages/${slug}): ahead by 5% or more in ${wins.length} of ${JOBS.length} jobs.`),
    `- [Where Rust is the fastest](${SITE_URL}/languages/rust-wins)`,
    "",
    "## Jobs timed against Rust",
    "",
    ...JOBS.map((job) => `- [${job.name}](${SITE_URL}/languages/jobs/${job.slug}): ${jobSentence(job, sourceOf(job))}`),
    "",
    "## Blog",
    "",
    ...ARTICLES.map(({ slug, title, answer }) => `- [${title}](${SITE_URL}/blog/${slug}): ${answer}`),
    "",
    "## Sister sites",
    "",
    ...Object.values(SISTERS).map(({ name, url, live, says }) => (live ? `- [${name}](${url}): ${says}` : `- ${name}: ${says}, opening soon`)),
    "",
  ];

  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
