import { SisterLink } from "@/components/sister-link";
import { day, measured, times } from "@/lib/format";
import { claimOf, leadOf, type Pair } from "@/lib/schema";
import { TIMED_BY } from "@/lib/site";

function SourceLink({ source }: { source: Pair["source"] }) {
  if ("run" in source) return <a href={`/runs/${source.run}`}>{source.name}</a>;

  return (
    <>
      <a href={source.url}>{source.name}</a>
      {source.also ? (
        <>
          {" "}
          (<a href={source.also}>the other number</a>)
        </>
      ) : null}
    </>
  );
}

/** Everything a reader needs to judge one lead. */
export function PairFacts({ pair }: { pair: Pair }) {
  const { replaces, faster, source, unit } = pair;
  const claim = claimOf(pair);

  return (
    <dl className="facts">
      <div>
        <dt>Timed by</dt>
        <dd>{TIMED_BY[pair.timedBy].short}</dd>
      </div>
      <div>
        <dt>Source</dt>
        <dd>
          <SourceLink source={source} />
        </dd>
      </div>
      {claim ? (
        <div>
          <dt>What its maker claims</dt>
          <dd>
            {claim.farApart ? (
              <>
                {times(claim.lead)}, {measured(claim.after, unit)} against {measured(claim.before, unit)}. We measured {times(leadOf(pair))}.{" "}
              </>
            ) : null}
            <a href={claim.url}>{claim.name}</a>, {claim.licence}
          </dd>
        </div>
      ) : null}
      <div>
        <dt>Versions</dt>
        <dd>
          {replaces.name}: {replaces.version}
          <br />
          {faster.name}: {faster.version}
        </dd>
      </div>
      <div>
        <dt>Machine</dt>
        <dd>{pair.machine}</dd>
      </div>
      <div>
        <dt>{pair.dateOf === "run" ? "Run on" : "Published on"}</dt>
        <dd>
          <time dateTime={pair.date}>{day(pair.date)}</time>
        </dd>
      </div>
      {"licence" in source ? (
        <div>
          <dt>Terms of the source</dt>
          <dd>{source.licence}</dd>
        </div>
      ) : null}
      {faster.madeWith ? (
        <div>
          <dt>Made with {faster.madeWith}</dt>
          <dd>
            <SisterLink to={faster.madeWith} />
          </dd>
        </div>
      ) : null}
    </dl>
  );
}
