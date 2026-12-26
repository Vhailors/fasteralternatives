import type { MetadataRoute } from "next";

import { ARTICLES } from "@/lib/blog";
import { JOBS, LIST, NAMES, TOOLS } from "@/lib/list";
import { RUNS } from "@/lib/runs";
import { KINDS, SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const listed = [
    "/",
    ...TOOLS.map(({ slug }) => `/faster-than/${slug}`),
    ...KINDS.map(({ kind }) => `/kind/${kind}`),
    "/languages",
    "/languages/rust-wins",
    ...NAMES.map(({ slug }) => `/languages/${slug}`),
    ...JOBS.map(({ slug }) => `/languages/jobs/${slug}`),
    ...RUNS.map(({ slug }) => `/runs/${slug}`),
    "/rules",
    "/add",
    "/blog",
    "/privacy",
  ];

  return [...listed.map((path) => ({ url: `${SITE_URL}${path}`, lastModified: LIST.updated })), ...ARTICLES.map(({ slug, updated }) => ({ url: `${SITE_URL}/blog/${slug}`, lastModified: updated }))];
}
