import { SISTERS, type Sister } from "@/lib/site";

/** Never in the footer: a link to our own site from every page looks like link spam to search engines. */
export function SisterLink({ to }: { to: Sister }) {
  const { name, url, live } = SISTERS[to];

  return live ? (
    <a href={url} rel="nofollow">
      {name}
    </a>
  ) : (
    <span>
      {name} <small>(opening soon)</small>
    </span>
  );
}
