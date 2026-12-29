import { z } from "zod";
import { TOOL_NAMES } from "./tool-names.ts";

// The shape of data/list.json. `pnpm build` and `pnpm check-list` stop at an entry that does not fit:
// one without a version, a date, a machine or a source, or one whose lead is under the margin.

/** The smallest lead that counts. Anything closer is too close to call. */
export const MARGIN = 1.05;

export const KINDS = ["3d", "languages", "javascript", "browser", "python", "servers", "command-line", "files-and-data"] as const;

export const UNITS = ["ms", "requests/s", "MB/s", "MiB/s", "GB/s"] as const;

const Text = z.string().trim().min(1);

const Slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

const Day = z.iso.date();

const Link = z.url({ protocol: /^https$/ });

/** What the source says. A version or a machine it does not name is written as "not stated", never left out. */
const Stated = Text;

const Tool = z.strictObject({ name: Text, version: Stated });

const Pair = z
  .strictObject({
    slug: Slug,
    /** Last substantive edit to this comparison on the site, independent of the run date. */
    updated: Day,
    kind: z.enum(KINDS),
    /** What people use now. */
    replaces: Tool,
    faster: Tool.extend({ madeWith: z.enum(["Blood", "Rattle"]).optional() }),
    /** One named job, as an instruction: "Link Chromium 145". */
    job: Text,
    unit: z.enum(UNITS),
    before: z.number().positive(),
    after: z.number().positive(),
    timedBy: z.enum(["independent", "maker", "us"]),
    machine: Stated,
    date: Day,
    /** Whether `date` is the day of the run, or the day the source published the numbers because it names no other. */
    dateOf: z.enum(["run", "published"]),
    /** Either a public address, or a run of our own under data/runs. */
    source: z.union([
      z.strictObject({
        name: Text,
        url: Link,
        /** The page with the other number, when the source keeps each tool's in a file of its own. */
        also: Link.optional(),
        licence: Text,
      }),
      z.strictObject({ name: Text, run: Slug }),
    ]),
    /** What the maker measured, once we timed the job ourselves. The row keeps the link, and both leads when they lie far apart. */
    claim: z.strictObject({ date: Day, dateOf: z.enum(["run", "published"]), name: Text, url: Link, licence: Text, before: z.number().positive(), after: z.number().positive() }).optional(),
    /** Evidence for the setup and tradeoffs beyond the timing table. */
    references: z.array(z.strictObject({ name: Text, url: Link })).optional(),
    /** Where it does not win. */
    catch: Text,
    /** The public entry of an open dispute. The row says so until it is settled. */
    dispute: Link.optional(),
  })
  .refine((pair) => TOOL_NAMES.has(pair.replaces.name), { error: "Add the file and command names for Project check", path: ["replaces", "name"] })
  .refine((pair) => leadOf(pair) >= MARGIN, { error: `The lead is under ${MARGIN}, so it is too close to call`, path: ["after"] })
  .refine((pair) => !pair.claim || pair.timedBy === "us", { error: "A maker's claim stands beside a run of our own only", path: ["claim"] });

const Result = z.strictObject({ name: Text, version: Stated, value: z.number().positive() });

const Job = z.strictObject({
  slug: Slug,
  name: Text,
  source: Slug,
  unit: z.enum(["ms", "requests/s"]),
  /** The best Rust entry, and how many there were when the source has several. */
  rust: z.strictObject({ version: Stated, value: z.number().positive(), entries: z.int().positive().optional() }),
  /** The best entry of every other name that is ahead of Rust, and always the best of all. */
  results: z.array(Result).min(1),
  note: Text.optional(),
});

const Source = z.strictObject({
  slug: Slug,
  name: Text,
  repository: Link,
  /** The commit the import script reads. */
  commit: z.string().regex(/^[0-9a-f]{40}$/),
  /** The file or folder that holds the run, at that commit. */
  path: Text,
  /** The page a reader opens to see the run. */
  url: Link,
  date: Day,
  dateOf: z.enum(["run", "published"]).optional(),
  machine: Text,
  licence: Text,
  note: Text.optional(),
});

const Name = z.strictObject({ slug: Slug, name: Text, kind: z.enum(["language", "framework"]), language: Text });

const once = (values: readonly string[]) => new Set(values).size === values.length;

export const ListSchema = z
  .strictObject({
    updated: Day,
    pairs: z.array(Pair).min(1),
    languages: z.strictObject({ sources: z.array(Source).min(1), names: z.array(Name).min(1), jobs: z.array(Job).min(1) }),
  })
  .refine((list) => once(list.pairs.map((pair) => pair.slug)), { error: "Two pairs share a slug", path: ["pairs"] })
  .refine((list) => once(list.languages.jobs.map((job) => job.slug)), { error: "Two jobs share a slug", path: ["languages", "jobs"] })
  .refine((list) => once(list.languages.names.map((name) => name.slug)), { error: "Two names share a slug", path: ["languages", "names"] })
  .superRefine((list, context) => {
    const sources = new Set(list.languages.sources.map((source) => source.slug));
    const names = new Set(list.languages.names.map((name) => name.name));

    for (const [at, job] of list.languages.jobs.entries()) {
      if (!sources.has(job.source)) context.addIssue({ code: "custom", message: `No source "${job.source}"`, path: ["languages", "jobs", at, "source"] });

      for (const result of job.results) {
        if (!names.has(result.name)) context.addIssue({ code: "custom", message: `"${result.name}" is not in names`, path: ["languages", "jobs", at, "results"] });
      }
    }
  });

export type List = z.infer<typeof ListSchema>;

export type Pair = List["pairs"][number];

export type Kind = Pair["kind"];

export type Unit = (typeof UNITS)[number];

export type Job = List["languages"]["jobs"][number];

export type Source = List["languages"]["sources"][number];

export type Name = List["languages"]["names"][number];

/** How many times as fast. Times shrink and rates grow, so the two divide the other way round. */
export function leadOf({ unit, before, after }: { unit: Unit; before: number; after: number }): number {
  return unit === "ms" ? before / after : after / before;
}

const FAR_APART = 0.25;

/** The lead the maker claims, and whether ours differs from it by more than a quarter. */
export function claimOf({ unit, claim, ...ours }: Pair) {
  if (!claim) return null;
  const lead = leadOf({ unit, ...claim });

  return { ...claim, lead, farApart: Math.abs(leadOf({ unit, ...ours }) / lead - 1) > FAR_APART };
}
