import { readFile, stat } from "node:fs/promises";

import { ListSchema, MARGIN } from "../src/lib/schema.ts";

// The same check the build makes, without building: `pnpm check-list`, or `pnpm check-list some-other.json`.
const file = process.argv[2] ?? "data/list.json";

const list = ListSchema.safeParse(JSON.parse(await readFile(file, "utf8")));

if (list.success) {
  const { pairs, languages } = list.data;

  await Promise.all(pairs.map(({ source }) => ("run" in source ? stat(`data/runs/${source.run}.json`) : null)));

  process.stdout.write(`${file}: ${pairs.length} pairs and ${languages.jobs.length} jobs, each with its versions, date, machine and source. Every pair leads by ${MARGIN} times or more.\n`);
} else {
  process.stderr.write(`${file} does not fit:\n${list.error.issues.map((issue) => `- ${issue.path.join(".")}: ${issue.message}`).join("\n")}\n`);
  process.exitCode = 1;
}
