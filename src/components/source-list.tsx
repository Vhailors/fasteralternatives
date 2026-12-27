import { Machine } from "@/components/machine";
import { day } from "@/lib/format";
import { JOBS, SOURCES } from "@/lib/list";

/** The five sources of the languages section, with what a reader should know about each. */
export function SourceList() {
  return (
    <ul className="sources">
      {SOURCES.map((source) => (
        <li key={source.slug}>
          <p>
            <b>
              <a href={source.url}>{source.name}</a>
            </b>
            , {JOBS.filter((job) => job.source === source.slug).length} of {JOBS.length} jobs. {source.dateOf === "published" ? "table published " : null}{day(source.date)}, <Machine machine={source.machine} url={source.url} />. {source.licence}, read at commit {source.commit.slice(0, 7)}.
          </p>
          {source.note ? <p>{source.note}</p> : null}
        </li>
      ))}
    </ul>
  );
}
