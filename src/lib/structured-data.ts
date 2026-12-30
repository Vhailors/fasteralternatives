import { SITE_NAME, SITE_URL } from "./site";

export type SchemaValue = string | number | boolean | undefined | SchemaNode | readonly SchemaValue[];

/** A JSON-LD node. A property left undefined is dropped when the node is written out. */
export type SchemaNode = { readonly "@type"?: string; readonly "@id"?: string; readonly [property: string]: SchemaValue };

// The studio that runs the site. The id is the one its own site declares, so engines join the two.
export const PUBLISHER = {
  "@type": "Organization",
  "@id": "https://www.raijuna.com/#organization",
  name: "Raijuna",
  url: "https://www.raijuna.com",
  sameAs: ["https://x.com/vhailors", "https://www.linkedin.com/in/dominik-raijuna-61549539b/", "https://bsky.app/profile/raijuna.bsky.social"],
} satisfies SchemaNode;

export const WEBSITE_ID = `${SITE_URL}/#website`;

export type Crumb = { name: string; path: string };

export const breadcrumbs = (trail: readonly Crumb[]) => ({
  "@type": "BreadcrumbList",
  itemListElement: [{ name: SITE_NAME, path: "/" }, ...trail].map(({ name, path }, at) => ({ "@type": "ListItem", position: at + 1, name, item: `${SITE_URL}${path}` })),
}) satisfies SchemaNode;

export const itemList = (name: string, items: readonly Crumb[]) => ({
  "@type": "ItemList",
  name,
  numberOfItems: items.length,
  itemListElement: items.map((item, at) => ({ "@type": "ListItem", position: at + 1, name: item.name, url: `${SITE_URL}${item.path}` })),
}) satisfies SchemaNode;
