import { measured, times } from "./format.ts";
import { leadOf, type Pair } from "./schema.ts";
import { SITE_URL } from "./site.ts";

const CREDIT = { independent: "Timed by an independent party", maker: "Timed by the maker", us: "Timed by us" };

export function posterFor(pair: Pair) {
  const { slug, faster, replaces, job, before, after, unit, date, timedBy } = pair;
  const lead = times(leadOf(pair));
  const title = `${faster.name} outruns ${replaces.name}`;
  const credit = `${CREDIT[timedBy]}, ${date.slice(0, 4)}`;
  const address = new URL(SITE_URL).host;
  const maximum = Math.max(before, after);

  const bars = [
    { label: `${replaces.name} ${measured(before, unit)}`, fraction: before / maximum },
    { label: `${faster.name} ${measured(after, unit)}`, fraction: after / maximum },
  ];

  const alt = `${title}: ${lead} as fast. ${job}. ${bars.map(({ label }) => label).join(", ")}. ${credit}. ${address}`;

  return { slug, lead, title, job, bars, address, credit, alt, url: `/posters/${slug}.png` };
}

export type Poster = ReturnType<typeof posterFor>;
