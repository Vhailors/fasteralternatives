import Link from "next/link";

import { times } from "@/lib/format";
import { bestOf } from "@/lib/list";
import type { Job } from "@/lib/schema";

/** Jobs as links, with who is fastest beside Rust and by how much. */
export function JobList({ jobs }: { jobs: readonly Job[] }) {
  return (
    <ul className="rows">
      {jobs.map((job) => {
        const { name, lead, verdict } = bestOf(job);

        return (
          <li key={job.slug}>
            <Link href={`/languages/jobs/${job.slug}`}>
              <b>{job.name}</b>
              <em>{verdict === "close" ? "level" : times(verdict === "rust" ? 1 / lead : lead)}</em>
              <span>{verdict === "rust" ? `Rust, then ${name}` : verdict === "close" ? `Rust and ${name}` : name}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
