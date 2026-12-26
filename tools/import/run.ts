import { readFile, writeFile } from "node:fs/promises";

import { ListSchema, MARGIN, leadOf, type Job, type Source } from "../../src/lib/schema.ts";
import { benchmarksGame } from "./benchmarksgame.ts";
import { httparena } from "./httparena.ts";
import { langarena } from "./langarena.ts";
import { relatedPosts } from "./related-posts.ts";
import { speedComparison } from "./speed-comparison.ts";

// Reads every source again at the commit data/list.json names and writes the jobs back.
// To take a newer run, change that source's commit, path, url and date first.

const FILE = new URL("../../data/list.json", import.meta.url);

const SCRIPTS = new Map([
  ["langarena", langarena],
  ["benchmarks-game", benchmarksGame],
  ["speed-comparison", speedComparison],
  ["httparena", httparena],
  ["related-posts", relatedPosts],
]);

const slugOf = (name: string) =>
  name
    .toLowerCase()
    .replaceAll("a*", "a-star")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

async function jobsOf(source: Source): Promise<Job[]> {
  const script = SCRIPTS.get(source.slug);

  if (!script) throw new Error(`No import script for ${source.slug}`);

  return (await script(source)).map((job) => ({ slug: slugOf(job.name), ...job }));
}

const list = ListSchema.parse(JSON.parse(await readFile(FILE, "utf8")));

const before = JSON.stringify(list.languages.jobs);

const jobs = (await Promise.all(list.languages.sources.map(jobsOf))).flat();

const next = { ...list, languages: { ...list.languages, jobs } };

const checked = ListSchema.safeParse(JSON.parse(JSON.stringify(next)));

if (!checked.success) throw new Error(checked.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join("\n"));

await writeFile(FILE, `${JSON.stringify(checked.data, null, 2)}\n`);

const leads = jobs.map((job) => leadOf({ unit: job.unit, before: job.rust.value, after: job.results[0]?.value ?? 0 }));

process.stdout.write(
  [
    `${jobs.length} jobs: ${leads.filter((lead) => lead >= MARGIN).length} beat Rust, ${leads.filter((lead) => lead < MARGIN && lead > 1 / MARGIN).length} are too close to call, Rust leads ${leads.filter((lead) => lead <= 1 / MARGIN).length}.`,
    before === JSON.stringify(checked.data.languages.jobs) ? "Nothing moved." : "The jobs changed: read the difference before you commit it.",
    "",
  ].join("\n"),
);
