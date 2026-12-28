import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Bars, better } from "@/components/bars";
import { Crumbs } from "@/components/crumbs";
import { DisputeForm } from "@/components/dispute-form";
import { PairFacts } from "@/components/pair-facts";
import { PairList } from "@/components/pair-list";
import { PairRace } from "@/components/pair-race";
import { TimeBack } from "@/components/time-back";
import { SavePicture } from "@/components/save-picture";
import { badgeLayout } from "@/lib/badge";
import { pairRow } from "@/lib/dispute";
import { day, listed, measured, slugOf, times } from "@/lib/format";
import { PAIRS, TOOLS, type Tool } from "@/lib/list";
import { pageMetadata } from "@/lib/page-metadata";
import { posterFor } from "@/lib/poster";
import { FORMATS } from "@/lib/draw-poster";
import { leadOf, type Pair } from "@/lib/schema";
import { RUNS } from "@/lib/runs";
import { pairSentence } from "@/lib/sentence";
import { KINDS, SITE_URL, TIMED_BY } from "@/lib/site";

export const dynamicParams = false;

export const generateStaticParams = () => TOOLS.map(({ slug }) => ({ slug }));

type Props = { params: Promise<{ slug: string }> };

const toolAt = async (params: Props["params"]) => {
  const { slug } = await params;

  return TOOLS.find((tool) => tool.slug === slug);
};

const pathOf = (tool: Tool) => `/faster-than/${tool.slug}`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const tool = await toolAt(params);

  if (!tool) return {};
  const [first] = tool.pairs;

  const alternatives = listed(tool.pairs.map(({ faster }) => faster.name));
  const title = `${tool.name} vs ${alternatives}: benchmark results`;
  const { job, faster, after, before, unit, date, dateOf } = first;
  const description = `${job}: ${faster.name} ${measured(after, unit)}, ${tool.name} ${measured(before, unit)}. ${dateOf === "run" ? "Timed" : "Published"} on ${day(date)}. See limits.`;

  const { url, alt } = posterFor(first);
  const { width, height } = FORMATS.Link;

  return pageMetadata({ title, description, path: pathOf(tool), image: { url, alt, width, height } });
}

function PairSection({ pair, path }: { pair: Pair; path: string }) {
  const { replaces, faster, unit } = pair;
  const { source } = pair;
  const run = "run" in source ? RUNS.find(({ slug }) => slug === source.run) : undefined;
  const badge = `[![${faster.name}: ${times(leadOf(pair))} as fast as ${replaces.name}](${SITE_URL}/badge/${pair.slug}.svg)](${SITE_URL}${path})`;

  return (
    <section className="pair" aria-labelledby={pair.slug}>
      <h2 id={pair.slug} className="pair-name">
        <span>{faster.name}</span> <em>{times(leadOf(pair))}</em>
      </h2>
      {pair.dispute ? (
        <p className="in-dispute">
          Somebody disputes this row. <a href={pair.dispute}>Read the dispute</a>
        </p>
      ) : null}
      <PairRace pair={pair} />
      <div className="pair-in">
        <div>
          <p className="answer">{pairSentence(pair)}</p>
          <Bars
            unit={unit}
            bars={[
              { label: replaces.name, value: pair.before },
              { label: faster.name, value: pair.after },
            ]}
          />
          <p>{better(unit)}</p>
          <h3>Where it does not win</h3>
          <p>{pair.catch}</p>
          {run && pair.kind !== "browser" ? (
            <>
              <h3>What went into the timing</h3>
              <p>{run.job}</p>
              {run.results.filter(({ tool }) => tool === replaces.name || tool === faster.name).map((result) => (
                <p key={result.tool}>{result.tool}: {result.all.length} measurements, from {measured(result.lowest, unit)} to {measured(result.highest, unit)}. The bar shows the median.</p>
              ))}
              <Link href={`/runs/${run.slug}`}>Read every measurement and the scripts</Link>
            </>
          ) : null}
        </div>
        <div>
          <PairFacts pair={pair} />
          <p className="who">{TIMED_BY[pair.timedBy].long}</p>
        </div>
      </div>
      {unit === "ms" ? <TimeBack pair={pair} /> : null}
      <DisputeForm id={`dispute-${pair.slug}`} about={`${replaces.name} to ${faster.name}`} row={pairRow(pair)} />
      <details className="dispute">
        <summary>Show this lead in a README</summary>
        <div className="form">
          <img src={`/badge/${pair.slug}.svg`} alt={`Badge: ${times(leadOf(pair))} as fast as ${replaces.name}`} width={badgeLayout(pair).width} height={20} />
          <code className="copy">{badge}</code>
        </div>
      </details>
      <SavePicture poster={posterFor(pair)} />
    </section>
  );
}

export default async function ToolPage({ params }: Props) {
  const tool = await toolAt(params);

  if (!tool) notFound();
  const kind = KINDS.find((candidate) => candidate.kind === tool.kind);
  const others = PAIRS.filter((pair) => pair.kind === tool.kind && pair.replaces.name !== tool.name);
  const outrun = PAIRS.filter((pair) => pair.faster.name === tool.name);
  const next = PAIRS.filter((pair) => tool.pairs.some(({ faster }) => faster.name === pair.replaces.name));

  return (
    <article className="page wrap">
      <Crumbs trail={[...(kind ? [{ name: kind.name, path: `/kind/${kind.kind}` }] : []), { name: tool.name, path: pathOf(tool) }]} />
      <h1>Faster alternative to {tool.name}</h1>
      {tool.pairs.map((pair) => (
        <PairSection key={pair.slug} pair={pair} path={pathOf(tool)} />
      ))}
      {next.map((pair) => (
        <p key={pair.slug} className="chain">
          Something outruns {pair.replaces.name} too: <Link href={`/faster-than/${slugOf(pair.replaces.name)}`}>{pair.faster.name}, {times(leadOf(pair))}</Link>.
        </p>
      ))}
      {outrun.map((pair) => (
        <p key={pair.slug} className="chain">
          {tool.name} itself outruns <Link href={`/faster-than/${slugOf(pair.replaces.name)}`}>{pair.replaces.name}, {times(leadOf(pair))}</Link>.
        </p>
      ))}
      {tool.kind === "languages" ? (
        <p className="chain">
          Languages and frameworks timed job by job: <Link href="/languages">is it faster than Rust?</Link>
        </p>
      ) : null}
      {kind && others.length > 0 ? (
        <section>
          <h2 className="bar-title">More faster {kind.about}</h2>
          <PairList pairs={others} />
        </section>
      ) : null}
    </article>
  );
}
