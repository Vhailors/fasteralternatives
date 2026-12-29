import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Crumbs } from "@/components/crumbs";
import { SisterLink } from "@/components/sister-link";
import { Machine } from "@/components/machine";
import { day, measured, times } from "@/lib/format";
import { JOBS, NAMES, jobsThat, sourceOf, type Contender } from "@/lib/list";
import { pageMetadata } from "@/lib/page-metadata";

export const dynamicParams = false;

export const generateStaticParams = () => NAMES.map(({ slug }) => ({ name: slug }));

type Props = { params: Promise<{ name: string }> };

const contenderAt = async (params: Props["params"]) => {
  const { name } = await params;

  return NAMES.find(({ slug }) => slug === name);
};

function answerFor({ name, wins }: Contender) {
  const [widest] = wins;
  const most = widest ? ` The widest lead is ${times(widest.lead)}, at “${widest.job.name}”: ${measured(widest.value, widest.job.unit)} against ${measured(widest.job.rust.value, widest.job.unit)}.` : "";

  return `Yes, at some jobs. ${name} beats the best Rust entry by 5% or more in ${wins.length} of the ${JOBS.length} jobs on this list.${most}`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const contender = await contenderAt(params);

  if (!contender) return {};

  const { name, wins } = contender;
  const [widest] = wins;
  const description = `${name} beats the best Rust entry by at least 5% in ${wins.length} of ${JOBS.length} jobs.${widest ? ` Its widest lead is ${times(widest.lead)} at “${widest.job.name}”.` : ""}`;

  return pageMetadata({ title: `Is ${name} faster than Rust?`, description, path: `/languages/${contender.slug}` });
}

export default async function NamePage({ params }: Props) {
  const contender = await contenderAt(params);

  if (!contender) notFound();
  const { slug, name, kind, language, wins } = contender;
  const closest = wins.at(-1);
  const sources = [...new Set(wins.map(({ job }) => sourceOf(job)))];

  return (
    <article className="page wrap">
      <Crumbs
        trail={[
          { name: "Languages", path: "/languages" },
          { name, path: `/languages/${slug}` },
        ]}
      />
      <h1>Is {name} faster than Rust?</h1>
      <p className="answer">{answerFor(contender)}</p>
      <p>
        {kind === "framework" ? `${name} is a framework for ${language}. ` : ""}In every other job here it was behind Rust, too close to call, or not timed. Rust leads everyone in {jobsThat("rust").length} jobs: <Link href="/languages/rust-wins">see where</Link>.
      </p>
      <div className="table" role="region" aria-label={`Jobs in which ${name} is ahead`} tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th scope="col">Job</th>
              <th scope="col">{name}</th>
              <th scope="col">Rust</th>
              <th scope="col">Lead</th>
            </tr>
          </thead>
          <tbody>
            {wins.map(({ job, version, value, lead }) => (
              <tr key={job.slug}>
                <th scope="row">
                  <Link href={`/languages/jobs/${job.slug}`}>{job.name}</Link>
                </th>
                <td>
                  {measured(value, job.unit)}
                  <small>{version}</small>
                </td>
                <td>
                  {measured(job.rust.value, job.unit)}
                  <small>{job.rust.version}</small>
                </td>
                <td>
                  <em>{times(lead)}</em>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {closest ? (
        <section className="text">
          <h2>Which win was closest?</h2>
          <p>Among these wins, the smallest lead was {times(closest.lead)} at <Link href={`/languages/jobs/${closest.job.slug}`}>{closest.job.name}</Link>. {name} recorded {measured(closest.value, closest.job.unit)} against {measured(closest.job.rust.value, closest.job.unit)} for Rust. {closest.job.unit === "ms" ? "Divide the Rust time by the shorter time to check the ratio." : "Divide the higher request rate by the Rust rate to check the ratio."} We use the original values before rounding the display.</p>
          <p>Open the job to see which other entries finished ahead of Rust. A win here means beating Rust by at least 5%, not necessarily finishing first in the source table.</p>
        </section>
      ) : null}
      <h2 className="bar-title">Who timed it</h2>
      <ul className="sources">
        {sources.map((source) => (
          <li key={source.slug}>
            <a href={source.url}>{source.name}</a>, {source.dateOf === "published" ? "table published " : null}{day(source.date)}, <Machine machine={source.machine} url={source.url} />. {source.note}
          </li>
        ))}
      </ul>
      <p className="chain">
        Some of the fastest tools are rewrites. Made with Blood: <SisterLink to="Blood" />. Made with Rattle: <SisterLink to="Rattle" />.
      </p>
    </article>
  );
}
