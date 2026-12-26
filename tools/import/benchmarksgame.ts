import type { Job, Source } from "../../src/lib/schema.ts";
import { ahead, need, read, rows } from "./source.ts";

const JOBS = new Map([
  ["binarytrees", "Binary trees"],
  ["fannkuchredux", "Fannkuch, Benchmarks Game"],
  ["knucleotide", "DNA sequence counting"],
  ["mandelbrot", "Mandelbrot, Benchmarks Game"],
  ["nbody", "N-body, Benchmarks Game"],
  ["revcomp", "DNA reverse complement"],
  ["spectralnorm", "Spectral norm, Benchmarks Game"],
  ["fasta", "DNA sequence writing"],
  ["pidigits", "Digits of pi"],
  ["regexredux", "DNA regex matching"],
]);

/** The language of each compiler, and its version, which the data file does not hold but each program's page does. */
const COMPILERS = new Map([
  ["clang", { name: "C", version: "Clang 19.1.1" }],
  ["gcc", { name: "C", version: "GCC 14.2.0" }],
  ["icx", { name: "C", version: "Intel icx, number not stated" }],
  ["gpp", { name: "C++", version: "GCC 14.2.0" }],
  ["csharpaot", { name: "C#", version: ".NET 9.0.100, compiled ahead" }],
  ["csharpcore", { name: "C#", version: ".NET SDK 9.0.100" }],
]);

const RUST = "rustc 1.84.1";

export async function benchmarksGame(source: Source): Promise<Omit<Job, "slug">[]> {
  const all = rows(await read(source, source.path));

  return [...JOBS].map(([test, name]) => {
    const mine = all.filter((row) => row.get("name") === test);
    const largest = Math.max(...mine.map((row) => Number(row.get("n"))));

    const runs = mine
      .filter((row) => row.get("status") === "0" && Number(row.get("n")) === largest)
      .map((row) => ({ compiler: row.get("lang") ?? "", program: row.get("id") ?? "", value: Math.round(Number(row.get("elapsed-time(s)")) * 1000) }))
      .toSorted((a, b) => a.value - b.value);

    const rust = need(
      runs.find((run) => run.compiler === "rust"),
      `a Rust program for ${test}`,
    );

    // A compiler nobody has named here only stops the import when it would be on the page.
    const entries = runs.flatMap((run, at) => {
      if (run.compiler === "rust" || (run.value >= rust.value && runs.slice(0, at).some((other) => other.compiler !== "rust"))) return [];
      const compiler = need(COMPILERS.get(run.compiler), `the language of ${run.compiler}`);

      return [{ name: compiler.name, version: `${compiler.version}, program ${run.program}`, value: run.value }];
    });

    return { name, source: source.slug, unit: "ms", rust: { version: `${RUST}, program ${rust.program}`, value: rust.value }, results: ahead({ unit: "ms", entries, rust: rust.value }) };
  });
}
