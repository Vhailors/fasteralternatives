import { day, measured, times } from "./format";
import { leadOf, type Job, type Pair, type Source } from "./schema";
import { REPO_URL, SITE_URL } from "./site";

/** Where the forms on this site lead. GitHub shows the public entry with these fields filled in, and the person sends it. */
export const NEW_ENTRY = `${REPO_URL}/issues/new`;

/** One row as text: what a dispute is about, so nobody has to type it again. */
export const pairRow = (pair: Pair) =>
  [
    `${pair.replaces.name} (${pair.replaces.version}): ${measured(pair.before, pair.unit)}`,
    `${pair.faster.name} (${pair.faster.version}): ${measured(pair.after, pair.unit)}`,
    `Lead: ${times(leadOf(pair))}`,
    `Job: ${pair.job}`,
    `Machine: ${pair.machine}`,
    `Date: ${day(pair.date)}`,
    `Source: ${"url" in pair.source ? pair.source.url : `${SITE_URL}/runs/${pair.source.run}`}`,
    `Row: ${pair.slug}`,
  ].join("\n");

export const jobRow = (job: Job, source: Source) =>
  [
    `Rust (${job.rust.version}): ${measured(job.rust.value, job.unit)}`,
    ...job.results.slice(0, 3).map((result) => `${result.name} (${result.version}): ${measured(result.value, job.unit)}`),
    `Job: ${job.name}`,
    `Machine: ${source.machine}`,
    `Date: ${day(source.date)}`,
    `Source: ${source.url}`,
    `Row: ${job.slug}`,
  ].join("\n");
