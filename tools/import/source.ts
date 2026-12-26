import type { Job, Source } from "../../src/lib/schema.ts";

/** One name's best entry in a job, before the ones behind Rust are dropped. */
export type Entry = { name: string; version: string; value: number };

type Best = { unit: Job["unit"]; entries: readonly Entry[]; rust: number };

const attempts = 3;

/** Reads one file of a source at the commit in data/list.json. */
export async function read(source: Source, path: string): Promise<string> {
  const { origin, pathname } = new URL(source.repository);
  const url = origin === "https://github.com" ? `https://raw.githubusercontent.com${pathname}/${source.commit}/${path}` : `${source.repository}/-/raw/${source.commit}/${path}`;

  for (let attempt = 1; ; attempt += 1) {
    const response = await fetch(url).catch(() => null);

    if (response?.ok) return response.text();

    if (attempt === attempts || response?.status === 404) throw new Error(`${url}: ${response?.status ?? "no answer"}`);
  }
}

/** Keeps each name's best entry that is ahead of Rust, fastest first, and the best of all when none is. */
export function ahead({ unit, entries, rust }: Best): Entry[] {
  const lower = unit === "ms";
  const sorted = entries.toSorted((a, b) => (lower ? a.value - b.value : b.value - a.value));
  const seen = new Set<string>();

  return sorted.filter((entry, at) => {
    if (seen.has(entry.name)) return false;
    seen.add(entry.name);

    return at === 0 || (lower ? entry.value < rust : entry.value > rust);
  });
}

/** Text a source says must be there. A source that changed its shape stops the import instead of giving a wrong number. */
export function need<Value>(value: Value | undefined | null, what: string): Value {
  if (value === undefined || value === null) throw new Error(`Not found: ${what}`);

  return value;
}

/** Splits simple CSV. None of the sources quotes a comma. */
export function rows(csv: string): Map<string, string>[] {
  const [head = "", ...lines] = csv.trim().split(/\r?\n/);
  const columns = head.split(",");

  return lines.map((line) => new Map(line.split(",").map((cell, at) => [columns[at] ?? "", cell])));
}
