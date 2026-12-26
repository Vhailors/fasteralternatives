import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { marked } from "marked";
import { parse } from "yaml";
import { z } from "zod";

import { SISTERS } from "./site";

const Day = z.iso.date();

/** The block between the two `---` lines at the top of an article. AGENTS.md explains each field. */
const HeadSchema = z.strictObject({
  title: z.string().min(1).max(110),
  description: z.string().min(70).max(160),
  published: Day,
  updated: Day.optional(),
  answer: z.string().min(1),
  sources: z.array(z.strictObject({ label: z.string().min(1), url: z.string().regex(/^(?:https:\/\/|\/)/), date: Day })).min(1),
  corrections: z.array(z.strictObject({ date: Day, text: z.string().min(1) })).default([]),
});

export type Article = Omit<z.infer<typeof HeadSchema>, "updated"> & {
  slug: string;
  /** The day of the last change, or the day it came out. */
  updated: string;
  /** The text below the head, as HTML. */
  html: string;
};

const FOLDER = join(process.cwd(), "content/blog");

/** Our own sister sites get no search credit from an article. */
function withoutCredit(html: string): string {
  return Object.values(SISTERS).reduce((text, { url }) => text.replaceAll(`<a href="${url}`, `<a rel="nofollow" href="${url}`), html);
}

function readArticle(file: string): Article {
  const slug = file.replace(/\.md$/, "");
  const [, head, text] = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(readFileSync(join(FOLDER, file), "utf8")) ?? [];

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error(`content/blog/${file}: name it in lowercase words joined by hyphens`);

  if (head === undefined || text === undefined) throw new Error(`content/blog/${file}: it must open with a head between two --- lines`);
  const parsed = HeadSchema.safeParse(parse(head));

  if (!parsed.success) throw new Error(`content/blog/${file}: ${z.prettifyError(parsed.error)}`);

  return { ...parsed.data, slug, updated: parsed.data.updated ?? parsed.data.published, html: withoutCredit(marked.parse(text, { async: false })) };
}

/** Every file in content/blog is a published article, newest first. */
export const ARTICLES: readonly Article[] = readdirSync(FOLDER)
  .filter((file) => file.endsWith(".md"))
  .map(readArticle)
  .toSorted((a, b) => b.published.localeCompare(a.published) || a.title.localeCompare(b.title));
