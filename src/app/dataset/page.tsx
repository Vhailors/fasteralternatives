import Link from "next/link";

import { Crumbs } from "@/components/crumbs";
import { day } from "@/lib/format";
import { JOBS, LIST, PAIRS, SOURCES } from "@/lib/list";
import { pageMetadata } from "@/lib/page-metadata";
import { DATA_LICENCE, SITE_NAME } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Free software benchmark dataset: CSV and JSON",
  description: "Download paired software timings with versions, machines, dates and sources. Choose CSV for tool pairs or JSON for the full list including Rust comparisons.",
  path: "/dataset",
});

export default function Dataset() {
  return (
    <article className="page wrap">
      <Crumbs trail={[{ name: "Dataset", path: "/dataset" }]} />
      <h1>Free software benchmark dataset</h1>
      <p className="answer">Download <Link href="/data.csv" prefetch={false} download>{PAIRS.length} tool pairs as CSV</Link> or <Link href="/data.json" prefetch={false} download>the full list as JSON</Link>, including {JOBS.length} jobs against Rust. Both files are free, with no sign-in. List of {day(LIST.updated)}.</p>
      <div className="text">
        <h2>What does this download cover?</h2>
        <p><Link href="/software-benchmark-directory">Compare benchmark directories</Link> if you need more than the winning pairs.</p>
        <p>Use {SITE_NAME} to find a replacement for a tool you already use. Each CSV row puts two measurements from one run on the same machine side by side. We only list leads of at least 5%, so you cannot use the file to calculate how often a tool wins.</p>
        <p>For results beyond those wins, start with the original tables. Our <Link href="/languages">Rust comparisons</Link> keep the best alternative and entries ahead of Rust. They do not include every slower program.</p>
        <ul>
          {SOURCES.map((source) => {
            const jobs = JOBS.filter((job) => job.source === source.slug);

            return <li key={source.slug}><a href={source.url}>{source.name}</a>: {jobs.length} {jobs.length === 1 ? "job" : "jobs"} here, including {jobs[0]?.name}. {source.machine}. {source.licence}.</li>;
          })}
        </ul>
        <h2>How to read a row</h2>
        <p>Use the pair column as the key. Two alternatives for the same tool can share a page. Before belongs to the tool being replaced and after to its alternative. In milliseconds, divide before by after. For rates, divide after by before. The lead column gives that ratio rounded to two decimal places.</p>
        <p>Read date of alongside date: run means the day of the test, published means the day the source published the numbers. A maker’s claim has its own date. Do not mix its figures with those from a repeat run.</p>
        <h2>How to credit the data</h2>
        <p>Credit <Link href="/">{SITE_NAME}</Link>, link to <a href={DATA_LICENCE.url}>{DATA_LICENCE.name}</a> and say what you changed. That licence covers the list and our own measurements. For other timings, check the <Link href="/rules">terms of each source</Link>.</p>
      </div>
    </article>
  );
}
