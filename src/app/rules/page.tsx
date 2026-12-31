import Link from "next/link";

import { Crumbs } from "@/components/crumbs";
import { SourceList } from "@/components/source-list";
import { day } from "@/lib/format";
import { LIST, PAIRS } from "@/lib/list";
import { pageMetadata } from "@/lib/page-metadata";
import { RUNS, pairsOfRun } from "@/lib/runs";
import { DATA_LICENCE, NOT_AFFILIATED, REPO_IS_PUBLIC, TIMED_BY } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Rules and sources",
  description: "What a pair needs to be on the list: one job, one dated run on one machine, versions, a source and a lead of at least 5%. And every source with its terms.",
  path: "/rules",
});

type Entry = { name: string; url: string; licence: string; tools: Set<string> };

/** The pages of other people that a number was copied from, a maker's claim included. */
function pairSources(): Entry[] {
  const found = new Map<string, Entry>();

  for (const { source, claim, faster } of PAIRS) {
    for (const from of [source, claim]) {
      if (!from || !("url" in from)) continue;
      const entry = found.get(from.name) ?? { name: from.name, url: from.url, licence: from.licence, tools: new Set<string>() };

      entry.tools.add(faster.name);
      found.set(from.name, entry);
    }
  }

  return [...found.values()];
}

export default function Rules() {
  return (
    <article className="page wrap">
      <Crumbs trail={[{ name: "Rules and sources", path: "/rules" }]} />
      <h1>Rules and sources</h1>
      <p className="answer">“Faster” here means faster at one named job, in one dated run, on one machine. It never means faster in general.</p>
      <div className="text">
        <h2>What a pair needs</h2>
        <ol>
          <li>One job that both tools did, in words a stranger can follow.</li>
          <li>Both numbers from the same run. Two numbers from different runs never make a pair.</li>
          <li>The version of each tool, the machine and the date. When the source leaves one out, the row reads “not stated”. When it gives no day for the run, the row shows the day it was published.</li>
          <li>A public link to the run, at the version of the page we read.</li>
          <li>A lead of at least 5%. Anything closer is too close to call.</li>
          <li>One sentence on where the faster tool does not win.</li>
        </ol>
        <p>The lead is always worked out from the two numbers, never typed in. The site cannot be built while a row misses one of these.</p>

        <h2>Who timed it</h2>
        <dl>
          {Object.values(TIMED_BY).map(({ short, long }) => (
            <div key={short}>
              <dt>{short}</dt>
              <dd>{long}</dd>
            </div>
          ))}
        </dl>

        <h2>Our own runs</h2>
        <p>
          By 30 December 2026, we had repeated 12 of the 22 makers’ claims then on the list. On the other 10 rows, “Its own maker” means we have not repeated the test.
        </p>
        <p>
          When we repeat a test, our numbers replace the maker’s on the row, with a link to the claim, and the row shows both when the two leads differ by more than a quarter. A lead that does not hold leaves the list, and its run stays here. <Link href="/blog/do-faster-than-claims-hold-up">What came out</Link> is an article of its own.
          {" "}Compare both leads on the <Link href="/claims">claim board</Link>.
        </p>
        <ul>
          {RUNS.map(({ slug, title }) => (
            <li key={slug}>
              <Link href={`/runs/${slug}`}>{title}</Link>
              {pairsOfRun(slug).length === 0 ? ". Not on the list: the lead did not hold" : ""}
            </li>
          ))}
        </ul>

        <h2 id="withdrawn">Why did these comparisons disappear?</h2>
        <p>
          We withdrew Node.js and Bun, Express and Fastify, Flask and FastAPI, and Spring Boot and Quarkus. <a href="https://github.com/http-arena/HttpArena/tree/3ac680ccf916007f59b6ac64cdb870aef9d76641/site/data/results">HttpArena’s files</a> give rates for individual frameworks, but no shared run date or identifier. The date of the repository snapshot was not the publication date of both numbers.
        </p>
        <p>
          The same problem rules out 22 HttpArena jobs against Rust. We also dropped two related-post jobs because the project updated <a href="https://github.com/zupat/related_post_gen/commit/7760990288c220291cd98f8d091fd0b1ac2ee5f5">Rust</a> and <a href="https://github.com/zupat/related_post_gen/commit/b777ffa8827abddd7b1dd488096a3c5a7dd74185">Blood</a> separately. The <a href="https://salsa.debian.org/benchmarksgame-team/benchmarksgame/-/commit/28fe5cdc7e00df1702654a5a8aea6027bb3ce5f5">Benchmarks Game update</a> changed only some entries in a running table. It cannot date a joint run for the ten jobs we listed.
        </p>

        <h2>Disputes</h2>
        <p>
          Anyone can <Link href="/add">dispute a row</Link>. {REPO_IS_PUBLIC ? "The row then says so and links to the public dispute until it is settled. " : null}A wrong number is corrected or taken out, and nobody can pay to be listed, moved or removed.
        </p>

        <h2>Against Rust</h2>
        <p>
          The <Link href="/languages">languages section</Link> compares the best entry of each language or framework with the best Rust entry of the same job in the same run. Rust gets the same 5%: <Link href="/languages/rust-wins">where it leads</Link> has a page of its own.
        </p>
        <SourceList />

        <h2>Numbers from others</h2>
        <ul className="sources">
          {pairSources().map(({ name, url, licence, tools }) => (
            <li key={url}>
              <a href={url}>{name}</a>: {[...tools].join(", ")}. {licence}.
            </li>
          ))}
        </ul>
        <p>
          Some projects publish timings without terms that allow reuse. Their numbers are not copied here. The list last changed on {day(LIST.updated)}, and all of it is open to download as <a href="/data.json">data.json</a> or <a href="/data.csv">data.csv</a>. Reuse it with a link to this site, under <a href={DATA_LICENCE.url}>{DATA_LICENCE.name}</a>.
        </p>

        <h2>Names and pictures</h2>
        <p>{NOT_AFFILIATED} Names belong to their owners and are used only to say which tool a row is about. We show no tool’s logo. The hare, the heart and the maracas are drawn by a machine.</p>
      </div>
    </article>
  );
}
