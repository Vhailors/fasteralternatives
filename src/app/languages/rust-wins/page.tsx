import Link from "next/link";

import { Crumbs } from "@/components/crumbs";
import { JobList } from "@/components/job-list";
import { listed } from "@/lib/format";
import { JOBS, bestOf, jobsThat } from "@/lib/list";
import { pageMetadata } from "@/lib/page-metadata";

const RUST = jobsThat("rust").toSorted((a, b) => bestOf(a).lead - bestOf(b).lead);

const CLOSE = jobsThat("close");

export const metadata = pageMetadata({
  title: "Where Rust is the fastest",
  description: `Rust leads ${RUST.length} of ${JOBS.length} measured jobs by at least 5%, first of all ${listed(RUST.slice(0, 3).map((job) => job.name))}. ${CLOSE.length} more are too close to call.`,
  path: "/languages/rust-wins",
});

export default function RustWins() {
  return (
    <article className="page wrap">
      <Crumbs
        trail={[
          { name: "Languages", path: "/languages" },
          { name: "Where Rust wins", path: "/languages/rust-wins" },
        ]}
      />
      <h1>Where Rust is the fastest</h1>
      <p className="answer">
        In {RUST.length} of {JOBS.length} jobs no other entry comes within 5% of Rust. The same margin counts for Rust as for everyone else.
      </p>
      <section>
        <h2 className="bar-title">Rust leads</h2>
        <JobList jobs={RUST} />
      </section>
      <section>
        <h2 className="bar-title">Too close to call</h2>
        <JobList jobs={CLOSE} />
      </section>
      <p className="chain">
        <Link href="/languages">The jobs in which Rust is beaten</Link>
      </p>
    </article>
  );
}
