import { ARTICLES } from "@/lib/blog";
import { escapeXml, times } from "@/lib/format";
import { LIST, PAIRS, toolUrl } from "@/lib/list";
import { leadOf } from "@/lib/schema";
import { pairOrigin, pairSentence } from "@/lib/sentence";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

/** Articles and pairs as Atom (RFC 4287). A day has no hour, so each stamp is that day at midnight UTC. */
export function GET() {
  const entries = [
    ...ARTICLES.map(({ slug, title, answer, updated }) => ({ id: `/blog/${slug}`, link: `/blog/${slug}`, title, summary: answer, date: updated })),
    ...PAIRS.map((pair) => ({
      id: `/faster-than/pair/${pair.slug}`,
      link: toolUrl(pair),
      title: `${pair.replaces.name}: ${pair.faster.name}, ${times(leadOf(pair))}`,
      summary: `${pairSentence(pair)} ${pairOrigin(pair)}`,
      date: pair.updated,
    })),
  ].toSorted((a, b) => b.date.localeCompare(a.date));

  const feed = [
    '<?xml version="1.0" encoding="utf-8"?>',
    '<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="en">',
    `  <id>${SITE_URL}/feed.xml</id>`,
    `  <title>${SITE_NAME}</title>`,
    `  <link rel="self" type="application/atom+xml" href="${SITE_URL}/feed.xml"/>`,
    `  <link rel="alternate" type="text/html" href="${SITE_URL}/"/>`,
    `  <updated>${LIST.updated}T00:00:00Z</updated>`,
    "  <author><name>Raijuna</name></author>",
    ...entries.map(({ id, link, title, summary, date }) =>
      [
        "  <entry>",
        `    <id>${SITE_URL}${id}</id>`,
        `    <title>${escapeXml(title)}</title>`,
        `    <link rel="alternate" type="text/html" href="${SITE_URL}${link}"/>`,
        `    <updated>${date}T00:00:00Z</updated>`,
        `    <summary>${escapeXml(summary)}</summary>`,
        "  </entry>",
      ].join("\n"),
    ),
    "</feed>",
    "",
  ].join("\n");

  return new Response(feed, { headers: { "Content-Type": "application/atom+xml; charset=utf-8" } });
}
