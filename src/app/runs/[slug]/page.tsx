import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { better } from "@/components/bars";
import { Crumbs } from "@/components/crumbs";
import { PairList } from "@/components/pair-list";
import { day, measured } from "@/lib/format";
import { toolUrl } from "@/lib/list";
import { pageMetadata } from "@/lib/page-metadata";
import { RUNS, pairsOfRun, type Run } from "@/lib/runs";

export const dynamicParams = false;

export const generateStaticParams = () => RUNS.map(({ slug }) => ({ slug }));

type Props = { params: Promise<{ slug: string }> };

const runAt = async (params: Props["params"]) => {
  const { slug } = await params;

  return RUNS.find((run) => run.slug === slug);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const run = await runAt(params);

  return run ? pageMetadata({ title: run.title, description: `${run.title}. See every time we recorded on ${day(run.date)} and the scripts to repeat the run.`, path: `/runs/${run.slug}` }) : {};
}

function Times({ label, unit, results }: { label: string } & Pick<Run, "unit" | "results">) {
  return (
    <div className="table" role="region" aria-label={label} tabIndex={0}>
      <table>
        <thead>
          <tr>
            <th scope="col">Tool</th>
            <th scope="col">Middle</th>
            <th scope="col">Lowest</th>
            <th scope="col">Highest</th>
            <th scope="col">Runs</th>
          </tr>
        </thead>
        <tbody>
          {results.map((result) => (
            <tr key={result.tool}>
              <th scope="row">
                {result.tool} {result.version}
                <small>{result.how}</small>
              </th>
              <td>
                <em>{measured(result.median, unit)}</em>
              </td>
              <td>{measured(result.lowest, unit)}</td>
              <td>{measured(result.highest, unit)}</td>
              <td>{result.all.length}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default async function RunPage({ params }: Props) {
  const run = await runAt(params);

  if (!run) notFound();
  const pairs = pairsOfRun(run.slug);
  const parts = Map.groupBy(run.results, ({ part }) => part);

  return (
    <article className="page wrap">
      <Crumbs
        trail={[
          { name: "Rules and sources", path: "/rules" },
          { name: "Our own run", path: `/runs/${run.slug}` },
        ]}
      />
      <h1>{run.title}</h1>
      <p className="answer">{run.job}</p>
      <p>
        Timed by this site on {day(run.date)}. {run.machine}.
      </p>
      {pairs.length === 0 ? <p className="who">No lead from this run is on the list: it was under 5%, or the other side was ahead.</p> : null}
      <p>{better(run.unit)}</p>
      <div className="parts">
        {[...parts].map(([part, results], index) =>
          part ? (
            <details key={part} className="dispute" open={parts.size < 4 || index === 0}>
              <summary>{part}</summary>
              <Times label={part} unit={run.unit} results={results} />
            </details>
          ) : (
            <Times key="times" label="Times" unit={run.unit} results={results} />
          ),
        )}
      </div>
      <div className="text">
        <h2>What to know</h2>
        <ul>
          {run.notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
        {pairs.length > 0 && run.slug !== "browser-frameworks" ? (
          <>
            <h2>What the comparison leaves out</h2>
            {pairs.map((pair) => (
              <p key={pair.slug}><Link href={`${toolUrl(pair)}#${pair.slug}`}>{pair.replaces.name} and {pair.faster.name}</Link>: {pair.catch}{pair.claim ? <> <a href={pair.claim.url}>Maker’s comparison</a>, {pair.claim.dateOf === "run" ? "timed" : "published"} on {day(pair.claim.date)}.</> : null}</p>
            ))}
          </>
        ) : null}
        <h2>Every number</h2>
        <details className="dispute">
          <summary>All of them, in {run.unit}</summary>
          <pre>{run.results.map(({ tool, version, part, all }) => `${[part, tool, version].filter(Boolean).join(", ")}: ${all.join(" ")}`).join("\n")}</pre>
        </details>
        <h2>Repeat it</h2>
        <p>To repeat this job alone, choose an empty work folder and run these commands from the repository root on a machine with Docker:</p>
        <pre>{`data/runs/all.sh setup WORK ${run.slug}\ndata/runs/all.sh run WORK ${run.slug}`}</pre>
        <p>Replace WORK with the same folder in both commands. Setup downloads the versions in {run.slug}/setup.sh. The second command runs {run.slug}/run.py in that container and writes the measurements under WORK/results. Leave the machine idle. The script stops if other work uses more than 5% of the processor during its initial check.</p>
        <p>Compare the middle values first. The lowest and highest values show how far individual attempts varied. Expand the list under “Every number” to check whether a single unusual attempt accounts for an extreme.</p>
        {run.files.map(({ name, text }) => (
          <details key={name} className="dispute">
            <summary>{name}</summary>
            <pre>{text}</pre>
          </details>
        ))}
        {pairs.length > 0 ? <h2>Pairs from this run</h2> : null}
      </div>
      <PairList pairs={pairs} />
    </article>
  );
}
