import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Bars, better } from "@/components/bars";
import { Crumbs } from "@/components/crumbs";
import { DisputeForm } from "@/components/dispute-form";
import { JobContext } from "@/components/job-context";
import { Machine } from "@/components/machine";
import { SisterLink } from "@/components/sister-link";
import { jobRow } from "@/lib/dispute";
import { day, measured } from "@/lib/format";
import { JOBS, NAMES, bestOf, sourceOf } from "@/lib/list";
import { pageMetadata } from "@/lib/page-metadata";
import { jobSentence, jobSource } from "@/lib/sentence";

export const dynamicParams = false;

export const generateStaticParams = () => JOBS.map(({ slug }) => ({ job: slug }));

type Props = { params: Promise<{ job: string }> };

const jobAt = async (params: Props["params"]) => {
  const { job } = await params;

  return JOBS.find(({ slug }) => slug === job);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const job = await jobAt(params);

  if (!job) return {};

  const best = bestOf(job);
  const source = sourceOf(job);
  const description = `${job.name}: Rust ${measured(job.rust.value, job.unit)}, ${best.name} ${measured(best.value, job.unit)}. Compare entries in ${jobSource(source)}.`;

  return pageMetadata({ title: `${job.name}: what is faster than Rust?`, description, path: `/languages/jobs/${job.slug}` });
}

export default async function JobPage({ params }: Props) {
  const job = await jobAt(params);

  if (!job) notFound();
  const { rust, results, unit } = job;
  const source = sourceOf(job);
  const entries = [...results, { name: "Rust", ...rust }].toSorted((a, b) => (unit === "ms" ? a.value - b.value : b.value - a.value));

  return (
    <article className="page wrap">
      <Crumbs
        trail={[
          { name: "Languages", path: "/languages" },
          { name: job.name, path: `/languages/jobs/${job.slug}` },
        ]}
      />
      <h1>{job.name}</h1>
      <p className="answer">{jobSentence(job, source)}</p>
      {source.slug === "related-posts" ? (
        <p>
          On 23 December 2026 the project posted <a href={`${source.repository}/commit/7760990288c220291cd98f8d091fd0b1ac2ee5f5`}>Rust results</a> and then updated <a href={`${source.repository}/commit/b777ffa8827abddd7b1dd488096a3c5a7dd74185`}>Blood separately</a>. The <a href={`${source.repository}/pull/625`}>24 December update</a> reran neither. We removed the Rust and Blood pair because the table does not show a joint run.
        </p>
      ) : null}
      <div className="pair-in">
        <div>
          <Bars unit={unit} bars={entries.map(({ name, value }) => ({ label: name, value }))} />
          <p>
            {better(unit)} {results.length > 1 ? "Everything ahead of Rust is here; what is slower is left out." : "Only the best entry beside Rust is here."}
          </p>
          {job.note ? <p className="answer">{job.note}</p> : null}
        </div>
        <dl className="facts">
          <div>
            <dt>Timed by</dt>
            <dd>
              <a href={source.url}>{source.name}</a>
            </dd>
          </div>
          <div>
            <dt>{source.dateOf === "published" ? "Table published" : "Run on"}</dt>
            <dd>
              <time dateTime={source.date}>{day(source.date)}</time>
            </dd>
          </div>
          <div>
            <dt>Machine</dt>
            <dd><Machine machine={source.machine} url={source.url} /></dd>
          </div>
          <div>
            <dt>Terms of the source</dt>
            <dd>
              {source.licence}, commit {source.commit.slice(0, 7)}
            </dd>
          </div>
          <div className="wide">
            <dt>Versions</dt>
            <dd>
              {entries.map(({ name, version }) => (
                <span key={name} className="version">
                  {name}: {version}
                </span>
              ))}
            </dd>
          </div>
          {source.slug === "related-posts" ? (
            <div className="wide">
              <dt>Compiler versions</dt>
              <dd>
                <a href={`${source.repository}/blob/${source.commit}/dockerfiles/rust.Dockerfile`}>Rust build</a> and <a href={`${source.repository}/blob/${source.commit}/dockerfiles/blood.Dockerfile`}>Blood build</a>
              </dd>
            </div>
          ) : null}
          {rust.entries ? (
            <div className="wide">
              <dt>Rust entries</dt>
              <dd>{rust.entries === 1 ? "The only one in this job" : `The best of ${rust.entries}`}</dd>
            </div>
          ) : null}
          {results.some(({ name }) => name === "Blood") ? (
            <div className="wide">
              <dt>Made with Blood</dt>
              <dd>
                <SisterLink to="Blood" />
              </dd>
            </div>
          ) : null}
        </dl>
      </div>
      {source.note ? <p>{source.note}</p> : null}
      <JobContext job={job} />
      <DisputeForm id="dispute" about={job.name} row={jobRow(job, source)} />
      <nav className="kinds" aria-label="Names in this job">
        {NAMES.filter(({ name }) => results.some((result) => result.name === name)).map(({ slug, name }) => (
          <Link key={slug} href={`/languages/${slug}`}>
            Is {name} faster than Rust?
          </Link>
        ))}
        <Link href="/languages">All {JOBS.length} jobs</Link>
      </nav>
    </article>
  );
}
