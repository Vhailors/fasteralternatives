import { day, measured, times } from "./format";
import { bestOf } from "./list";
import { MARGIN, claimOf, leadOf, type Job, type Pair, type Source, type Unit } from "./schema";
import { TIMED_BY } from "./site";

const took = (unit: Unit) => (unit === "ms" ? "took" : "ran at");

/** The lead of one pair in words that stand on their own when somebody quotes them. */
export const pairSentence = (pair: Pair) =>
  `${pair.faster.name} is ${times(leadOf(pair))} as fast as ${pair.replaces.name} at one job: “${pair.job}” ${took(pair.unit)} ${measured(pair.after, pair.unit)} instead of ${measured(pair.before, pair.unit)}.`;

const BY = { independent: "People who make neither tool timed it", maker: "Its own maker timed it", us: "This site timed it" } as const satisfies Record<keyof typeof TIMED_BY, string>;

export function pairOrigin(pair: Pair): string {
  const claim = claimOf(pair);

  return `${BY[pair.timedBy]}${pair.dateOf === "run" ? " on" : ", published on"} ${day(pair.date)}.${claim ? ` Maker’s ${claim.farApart ? `claim of ${times(claim.lead)}` : "comparison"}, ${claim.dateOf === "run" ? "timed" : "published"} on ${day(claim.date)}.` : ""}`;
}

export const jobSource = (source: Source) =>
  source.dateOf === "published" ? `the ${source.name} table published on ${day(source.date)}` : `the ${source.name} run of ${day(source.date)}`;

/** Who is ahead in one job against Rust, and by how much. */
export function jobSentence(job: Job, source: Source): string {
  const best = bestOf(job);
  const numbers = `${measured(best.value, job.unit)} against ${measured(job.rust.value, job.unit)}`;
  const run = `in ${jobSource(source)}`;

  if (best.verdict === "beaten") return `${best.name} is ${times(best.lead)} as fast as the best Rust entry: ${numbers}, ${run}.`;

  if (best.verdict === "rust") return `Rust is the fastest here, ${times(1 / best.lead)} as fast as ${best.name}, the next best: ${measured(job.rust.value, job.unit)} against ${measured(best.value, job.unit)}, ${run}.`;

  return `Too close to call: ${best.name} and the best Rust entry are less than ${Math.round((MARGIN - 1) * 100)}% apart, ${numbers}, ${run}.`;
}
