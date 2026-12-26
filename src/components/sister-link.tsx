import { SISTERS, type Sister } from "@/lib/site";

export function SisterLink({ to }: { to: Sister }) {
  const { name, url, live } = SISTERS[to];

  return live ? (
    <a href={url}>{name}</a>
  ) : (
    <span>
      {name} <small>(opening soon)</small>
    </span>
  );
}
