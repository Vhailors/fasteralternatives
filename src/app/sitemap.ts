import type { MetadataRoute } from "next";

import { ARTICLES } from "@/lib/blog";
import { JOBS, LIST, NAMES, TOOLS } from "@/lib/list";
import { RUNS, pairsOfRun } from "@/lib/runs";
import { KINDS, SITE_URL } from "@/lib/site";

// Shared page edits count even when the measurements stay the same.
const lastEdit = (page: string, rows: readonly { updated: string }[]) =>
  rows.reduce((latest, row) => row.updated > latest ? row.updated : latest, page);

export default function sitemap(): MetadataRoute.Sitemap {
  const listed = [
    ...KINDS.map(({ kind }) => `/kind/${kind}`),
    "/languages",
    "/languages/rust-wins",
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
    { url: `${SITE_URL}/`, lastModified: lastEdit("2026-12-29", [LIST, ...LIST.pairs]) },
    { url: `${SITE_URL}/dataset`, lastModified: lastEdit("2026-12-29", [LIST]) },
    { url: `${SITE_URL}/software-benchmark-directory`, lastModified: "2026-12-30" },
    ...NAMES.map(({ slug }) => ({ url: `${SITE_URL}/languages/${slug}`, lastModified: "2026-12-30" })),
    ...listed.map((path) => ({ url: `${SITE_URL}${path}` })),
    ...TOOLS.map(({ slug, pairs }) => ({ url: `${SITE_URL}/faster-than/${slug}`, lastModified: lastEdit("2026-12-28", pairs) })),
    ...RUNS.map(({ slug }) => ({ url: `${SITE_URL}/runs/${slug}`, lastModified: lastEdit("2026-12-29", pairsOfRun(slug)) })),
    ...ARTICLES.map(({ slug, updated }) => ({ url: `${SITE_URL}/blog/${slug}`, lastModified: updated })),
  ];
}
