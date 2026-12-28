import type { Metadata } from "next";

import { SITE_NAME } from "./site";

export const SHARE_IMAGE = { url: "/art/share.png", width: 1200, height: 630, alt: "Faster Alternatives: a hare running across a yellow directory page" };

type Page = { title: string; description: string; path: string; image?: typeof SHARE_IMAGE };

/** Title, description, canonical address and share card of one page. */
export function pageMetadata({ title, description, path, image = SHARE_IMAGE }: Page): Metadata {
  return {
    title: `${title} | ${SITE_NAME}`.length <= 60 ? title : { absolute: title },
    description,
    alternates: { canonical: path, types: { "application/atom+xml": [{ url: "/feed.xml", title: SITE_NAME }] } },
    openGraph: { title, description, url: path, siteName: SITE_NAME, type: "website", locale: "en", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
