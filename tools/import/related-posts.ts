import type { Job, Source } from "../../src/lib/schema.ts";
import { ahead, need, read } from "./source.ts";

/** The versions are pinned in the project's own dockerfiles, not printed beside the times. */
const VERSIONS = new Map([
  ["Blood", "0.0.19"],
  ["C#", ".NET SDK 10.0.405"],
  ["D", "LDC 1.43.0"],
  ["Fortran", "GFortran, number not stated"],
]);

const RUST = "rustc 1.100.1";

/** The project times this as a baseline and leaves it out of its own fastest times. */
const BASELINE = "x86-64 Assembly";

/** "Blood Concurrent" and "C# Concurrent (JIT)" are builds of Blood and C#. */
const languageOf = (label: string) => label.replace(/ Concurrent/, "").replace(/ \(.*/, "");

function milliseconds(cell: string): number {
  const [, value, unit] = need(/([\d.]+) (ms|s)\b/.exec(cell), `a time in "${cell}"`);

  return unit === "s" ? Math.round(Number(value) * 1000) : Number(value);
}

function table(readme: string, heading: string) {
  const from = readme.indexOf(heading);

  if (from < 0) throw new Error(`Not found: ${heading}`);
  const lines = readme.slice(from).split("\n");
  const first = lines.findIndex((line) => line.startsWith("| -"));

  return lines
    .slice(first + 1, lines.findIndex((line, at) => at > first && !line.startsWith("|")))
    .map((line) => line.split("|").map((cell) => cell.trim()))
    .filter((cells) => cells.at(-2) !== "N/A")
    .map((cells) => ({ label: cells[1] ?? "", value: milliseconds(cells.at(-2) ?? "") }));
}

const TABLES = [
  { name: "Related posts, one core", heading: "### Single Core Results" },
  { name: "Related posts, all cores", heading: "### Multicore Results" },
];

export async function relatedPosts(source: Source): Promise<Omit<Job, "slug">[]> {
  const readme = await read(source, source.path);

  return TABLES.map(({ name, heading }) => {
    const times = table(readme, heading).filter((row) => row.label !== BASELINE);

    const rust = need(
      times.find((row) => languageOf(row.label) === "Rust"),
      `Rust in ${heading}`,
    );

    const entries = times.flatMap((row, at) => {
      const language = languageOf(row.label);

      if (language === "Rust" || (row.value >= rust.value && at > 0)) return [];

      return [{ name: language, version: need(VERSIONS.get(language), `the version of ${language}`), value: row.value }];
    });

    return { name, source: source.slug, unit: "ms", rust: { version: RUST, value: rust.value }, results: ahead({ unit: "ms", entries, rust: rust.value }) };
  });
}
