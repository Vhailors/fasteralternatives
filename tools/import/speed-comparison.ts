import type { Job, Source } from "../../src/lib/schema.ts";
import { ahead, need, read, rows } from "./source.ts";

/** Entries that sum the series two terms at a time: less work, so they are not the same job. */
const OTHER_WORK = new Set(["goose", "odin-simd", "strict", "cpython-paired-terms"]);

export async function speedComparison(source: Source): Promise<Omit<Job, "slug">[]> {
  const runs = rows(await read(source, `${source.path}/combined_results.csv`)).map((row) => ({
    target: row.get("target") ?? "",
    label: row.get("name") ?? "",
    version: row.get("version") ?? "",
    value: Number(row.get("median")),
  }));

  const rust = need(
    runs.filter((run) => run.target.startsWith("rust")).toSorted((a, b) => a.value - b.value)[0],
    "a Rust entry",
  );

  const entries = runs
    .filter((run) => !run.target.startsWith("rust") && !OTHER_WORK.has(run.target))
    .map((run) => ({ name: run.label.replace(/ \(.*/, ""), version: run.target.endsWith("avx512") ? `.NET SDK ${run.version}, with AVX-512` : run.version, value: run.value }));

  return [
    {
      name: "Digits of pi by series",
      source: source.slug,
      unit: "ms",
      rust: { version: `rustc ${rust.version} nightly, SIMD`, value: rust.value },
      results: ahead({ unit: "ms", entries, rust: rust.value }),
    },
  ];
}
