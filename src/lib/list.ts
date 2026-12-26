import json from "../../data/list.json";
import { slugOf } from "./format";
import { ListSchema, MARGIN, leadOf, type Job, type Kind, type Name, type Pair } from "./schema";

// The only door to data/list.json for the pages. Parsing here is what stops the build at an entry that does not fit.
const parsed = ListSchema.safeParse(json);

if (!parsed.success) throw new Error(`data/list.json does not fit:\n${parsed.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join("\n")}`);

export const LIST = parsed.data;

export const PAIRS: readonly Pair[] = LIST.pairs;

/** One thing people use now, with every pair that outruns it. */
export type Tool = { slug: string; name: string; kind: Kind; pairs: readonly [Pair, ...Pair[]] };

export const TOOLS: readonly Tool[] = [...Map.groupBy(PAIRS, (pair) => pair.replaces.name)].flatMap(([name, [first, ...rest]]) =>
  first ? [{ slug: slugOf(name), name, kind: first.kind, pairs: [first, ...rest] }] : [],
);

export const toolUrl = (pair: Pair) => `/faster-than/${slugOf(pair.replaces.name)}`;

export const JOBS: readonly Job[] = LIST.languages.jobs;

export const SOURCES = LIST.languages.sources;

export function sourceOf(job: Job) {
  const source = SOURCES.find(({ slug }) => slug === job.source);

  if (!source) throw new Error(`No source for ${job.slug}`);

  return source;
}

export const leadOverRust = (job: Job, value: number) => leadOf({ unit: job.unit, before: job.rust.value, after: value });

export type Verdict = "beaten" | "close" | "rust";

/** The fastest entry that is not Rust, with its lead. The list keeps them fastest first. */
export function bestOf(job: Job) {
  const [best] = job.results;

  if (!best) throw new Error(`No result in ${job.slug}`);
  const lead = leadOverRust(job, best.value);
  const verdict: Verdict = lead >= MARGIN ? "beaten" : lead > 1 / MARGIN ? "close" : "rust";

  return { ...best, lead, verdict };
}

export const jobsThat = (verdict: Verdict) => JOBS.filter((job) => bestOf(job).verdict === verdict);

export type Win = { job: Job; version: string; value: number; lead: number };

/** The jobs in which a name beats Rust by the margin, widest lead first. */
export const winsOf = (name: string): Win[] =>
  JOBS.flatMap((job) =>
    job.results.filter((result) => result.name === name && leadOverRust(job, result.value) >= MARGIN).map(({ version, value }) => ({ job, version, value, lead: leadOverRust(job, value) })),
  ).toSorted((a, b) => b.lead - a.lead);

const ENOUGH_WINS = 3;

export type Contender = Name & { wins: readonly Win[] };

const CONTENDERS: readonly Contender[] = LIST.languages.names
  .map((name) => ({ ...name, wins: winsOf(name.name) }))
  .filter(({ wins }) => wins.length > 0)
  .toSorted((a, b) => b.wins.length - a.wins.length || a.name.localeCompare(b.name));

/** Every name that beats Rust at least once. */
export const WINNERS = CONTENDERS;

/** The ones with enough wins for a page of their own. */
export const NAMES = CONTENDERS.filter(({ wins }) => wins.length >= ENOUGH_WINS);
