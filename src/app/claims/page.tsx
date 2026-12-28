import Image from "next/image";

import { Crumbs } from "@/components/crumbs";
import { PAIRS } from "@/lib/list";
import { pageMetadata } from "@/lib/page-metadata";
import { RUNS, type Run } from "@/lib/runs";
import { leadOf } from "@/lib/schema";
import { Board } from "./board";
import "./claims.css";

export const metadata = pageMetadata({
  title: "Claim board: makers’ speed claims, timed again",
  description: "Compare the lead each maker reported with the lead we measured. Pick a pair to see the job, every run and both sources.",
  path: "/claims",
});

function result(run: Run, name: string, median?: number) {
  const match = run.results.find((item) => item.tool === name && (median === undefined || item.median === median));

  if (!match) throw new Error(`Missing ${name} in ${run.slug}`);

  return { name, median: match.median, values: match.all };
}

function comparison(slug: string, job: string, runName: string, before: string, after: string, claim: { before: number; after: number; url: string }, readings?: { before: number; after: number }) {
  const run = RUNS.find((item) => item.slug === runName);

  if (!run) throw new Error(`Missing run for ${slug}`);
  const original = result(run, before, readings?.before);
  const alternative = result(run, after, readings?.after);
  const maker = leadOf({ unit: run.unit, ...claim });
  const ours = leadOf({ unit: run.unit, before: original.median, after: alternative.median });
  const ratio = ours / maker;
  const verdict = ours <= 1 ? "No lead here" : ratio > 1.25 ? "Larger here" : ratio < 0.8 ? "Smaller here" : "Held";

  return { slug, job, runName, date: run.date, unit: run.unit, original, alternative, url: claim.url, maker, ours, ratio, verdict } as const;
}

const rows = PAIRS.flatMap((pair) => {
  if (!pair.claim) return [];

  if (!("run" in pair.source)) throw new Error(`Missing run for ${pair.slug}`);

  return [comparison(pair.slug, pair.job, pair.source.run, pair.replaces.name, pair.faster.name, pair.claim, pair)];
});

// The pair left the directory. The maker's timings survive in “Do faster-than claims hold up?”
if (!rows.some((row) => row.runName === "git-bit")) {
  rows.push(comparison("git-bit", "Show the status of a clean folder", "git-bit", "git", "bit", {
    before: 71, after: 32,
    url: "https://github.com/maria-rcks/bit/blob/d4840f3495abba17a02c4f999af172fb56c7a41d/README.md?plain=1#L14",
  }));
}

export default function Claims() {
  const held = rows.filter((row) => row.verdict === "Held").length;

  return (
    <article className="page wrap">
      <Crumbs trail={[{ name: "Claim board", path: "/claims" }]} />
      <div className="claim-intro">
        <div>
          <h1>{rows.length} claims, timed again</h1>
          <p className="answer">{held} of {rows.length} leads came out within a quarter of the maker’s claim. Another machine and other files can change a lead. A smaller lead is not a false claim.</p>
        </div>
        <Image src="/ink-stamp.webp" alt="" width={494} height={460} />
      </div>
      <Board rows={rows.toSorted((a, b) => b.ratio - a.ratio)} />
    </article>
  );
}

export type Comparison = ReturnType<typeof comparison>;
