import Link from "next/link";

import { Crumbs } from "@/components/crumbs";
import { JobList } from "@/components/job-list";
import { JsonLd } from "@/components/json-ld";
import { SourceList } from "@/components/source-list";
import { JOBS, NAMES, WINNERS, bestOf, jobsThat } from "@/lib/list";
import { pageMetadata } from "@/lib/page-metadata";
import { itemList } from "@/lib/structured-data";

const BEATEN = jobsThat("beaten").toSorted((a, b) => bestOf(b).lead - bestOf(a).lead);

const CLOSE = jobsThat("close");

const RUST = jobsThat("rust");

const COUNTS = `In ${BEATEN.length} of ${JOBS.length} jobs something beats the best Rust entry by at least 5%. ${CLOSE.length} are too close to call, and Rust leads ${RUST.length}.`;

export const metadata = pageMetadata({ title: "Which languages and frameworks are faster than Rust?", description: `${WINNERS.length} languages and frameworks beat Rust somewhere. ${COUNTS}`, path: "/languages" });

export default function Languages() {
  return (
    <article className="page wrap">
      <Crumbs trail={[{ name: "Languages", path: "/languages" }]} />
      <JsonLd graph={[itemList("Languages and frameworks that beat Rust in three jobs or more", NAMES.map(({ slug, name }) => ({ name, path: `/languages/${slug}` })))]} />
      <h1>What is faster than Rust?</h1>
      <p className="answer">
        Nothing in general, and {WINNERS.length} languages and frameworks at some job. {COUNTS}
      </p>
      <section>
        <h2 className="bar-title">Ahead in three jobs or more</h2>
        <ul className="rows">
          {NAMES.map(({ slug, name, kind, language, wins }) => (
            <li key={slug}>
              <Link href={`/languages/${slug}`}>
                <b>Is {name} faster than Rust?</b>
                <em>{wins.length}</em>
                <span>{kind === "framework" ? `Framework for ${language}` : "Language"}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p>
          The number counts the jobs won here. A name with a runner in more jobs can win more, so it is not a ranking. {WINNERS.length - NAMES.length} more names win one or two jobs, on the pages of those jobs.
        </p>
      </section>
      <section>
        <h2 className="bar-title">Jobs in which Rust is beaten</h2>
        <JobList jobs={BEATEN} />
      </section>
      <p className="chain">
        <Link href="/languages/rust-wins">Where Rust is the fastest, and where it is too close to call</Link>
      </p>
      <section>
        <h2 className="bar-title">Where the numbers come from</h2>
        <SourceList />
      </section>
    </article>
  );
}
