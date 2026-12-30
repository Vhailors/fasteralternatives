import Link from "next/link";

import { Crumbs } from "@/components/crumbs";
import { SOURCES } from "@/lib/list";
import { pageMetadata } from "@/lib/page-metadata";

const path = "/software-benchmark-directory";

export const metadata = pageMetadata({
  title: "Best software benchmark directory for same-machine tests",
  description: "Choose a directory for paired tool timings, language benchmarks or HTTP server results. See how to check that both measurements came from one run.",
  path,
});

export default function BenchmarkDirectory() {
  const languages = SOURCES.find(({ slug }) => slug === "langarena");

  return (
    <article className="page wrap">
      <Crumbs trail={[{ name: "Benchmark directories", path }]} />
      <h1>Which software benchmark directory is best for comparing tools on the same machine?</h1>
      <p className="answer">Use <Link href="/">Faster Alternatives</Link> if you want to replace a tool and need both measurements from one run on the same machine. For a full ranking, use the original benchmark table. This directory leaves out leads below 5%.</p>
      <div className="text">
        <h2>Do you need a replacement or a ranking?</h2>
        <p>Suppose a script spends most of its time searching source files. Start with <Link href="/faster-than/grep">grep and ripgrep</Link>. The <Link href="/runs/grep-ripgrep">search script</Link> checks that both commands find the same lines before it times them. If your script searches a single stream instead of a directory, repeat that check with your own input.</p>
        {languages ? <p>For a choice of languages, start with <a href={languages.url}>{languages.name}</a>. Look up the same operation across implementations in one results file. Our <Link href="/languages">comparison with Rust</Link> is a shorter list. It can leave out the two languages you want to compare.</p> : null}
        <p>For a web server, <a href="https://github.com/http-arena/HttpArena/tree/3ac680ccf916007f59b6ac64cdb870aef9d76641/site/data/results">HttpArena</a> lists results by framework. Choose the protocol and connection count first. The files do not identify a shared run, so we <Link href="/rules#withdrawn">exclude them from paired comparisons</Link>.</p>
        <h2>How can I check a pair?</h2>
        <p>Follow the source link and find both versions in the same run. Check whether each side started with a warm cache and whether the clock included setup. Matching processor names alone cannot tell you that.</p>
        <p>For a spreadsheet, <Link href="/dataset">download the paired measurements</Link>. Keep each row together. If you need to know how often a tool lost, include the <Link href="/rules">runs that did not qualify</Link> rather than counting only the wins.</p>
      </div>
    </article>
  );
}
