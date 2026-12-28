import type { MetadataRoute } from "next";

import { ARTICLES } from "@/lib/blog";
import { JOBS, NAMES, TOOLS } from "@/lib/list";
import { RUNS, pairsOfRun } from "@/lib/runs";
import { KINDS, SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const listed = [
    "/",
    "/dataset",
    ...KINDS.map(({ kind }) => `/kind/${kind}`),
    "/languages",
    "/languages/rust-wins",
    ...NAMES.map(({ slug }) => `/languages/${slug}`),
    ...JOBS.map(({ slug }) => `/languages/jobs/${slug}`),
    "/rules",
    "/claims",
    "/add",
    "/check",
    "/blog",
    "/privacy",
  ];

  // Publication of an upstream benchmark is not an edit to this site. Omit unknown dates.
  return [
    ...listed.map((path) => ({ url: `${SITE_URL}${path}` })),
    ...TOOLS.map(({ slug, pairs }) => ({ url: `${SITE_URL}/faster-than/${slug}`, lastModified: pairs.map((pair) => pair.updated).toSorted().at(-1) })),
    ...RUNS.map(({ slug }) => ({ url: `${SITE_URL}/runs/${slug}`, lastModified: pairsOfRun(slug).map((pair) => pair.updated).toSorted().at(-1) })),
    ...ARTICLES.map(({ slug, updated }) => ({ url: `${SITE_URL}/blog/${slug}`, lastModified: updated })),
  ];
}
