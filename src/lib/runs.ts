import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { z } from "zod";

import { PAIRS } from "./list";
import { UNITS } from "./schema";

// Timings this site made itself. data/runs/<slug>.json holds the numbers, data/runs/<slug>/ the scripts,
// and the scripts beside them belong to every run.
const FOLDER = join(process.cwd(), "data/runs");

const RunSchema = z.strictObject({
  title: z.string().min(1),
  date: z.iso.date(),
  machine: z.string().min(1),
  job: z.string().min(1),
  unit: z.enum(UNITS),
  results: z
    .array(
      z.strictObject({
        tool: z.string().min(1),
        /** Which of several jobs of one run this is. */
        part: z.string().min(1).optional(),
        version: z.string().min(1),
        how: z.string().min(1),
        median: z.number().positive(),
        lowest: z.number().positive(),
        highest: z.number().positive(),
        /** Every single one, in the order they were taken. */
        all: z.array(z.number().positive()).min(1),
      }),
    )
    .min(2),
  notes: z.array(z.string().min(1)),
});

export type Run = z.infer<typeof RunSchema> & { slug: string; files: readonly { name: string; text: string }[] };

const SHARED = ["all.sh", "turns.py"];

function readRun(slug: string): Run {
  const run = RunSchema.parse(JSON.parse(readFileSync(join(FOLDER, `${slug}.json`), "utf8")));
  const own = readdirSync(join(FOLDER, slug)).toSorted().map((name) => join(slug, name));

  return { ...run, slug, files: [...own, ...SHARED].map((name) => ({ name, text: readFileSync(join(FOLDER, name), "utf8") })) };
}

export const RUNS: readonly Run[] = readdirSync(FOLDER)
  .filter((file) => file.endsWith(".json"))
  .map((file) => readRun(file.replace(/\.json$/, "")));

export const pairsOfRun = (slug: string) => PAIRS.filter((pair) => "run" in pair.source && pair.source.run === slug);

// A pair may not claim a run that is missing, nor numbers the run does not hold.
for (const pair of PAIRS) {
  if (!("run" in pair.source)) continue;
  const { run: slug } = pair.source;
  const run = RUNS.find((candidate) => candidate.slug === slug);

  if (!run) throw new Error(`${pair.slug}: no run "${slug}" in data/runs`);

  for (const [tool, value] of [[pair.replaces.name, pair.before], [pair.faster.name, pair.after]] as const) {
    if (run.unit !== pair.unit || !run.results.some((result) => result.tool === tool && result.median === value)) throw new Error(`${pair.slug}: data/runs/${slug}.json has no ${value} ${pair.unit} for ${tool}`);
  }
}
