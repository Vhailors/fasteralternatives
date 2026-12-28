"use client";

import { Fragment, useState } from "react";
import { day, measured, times } from "@/lib/format";
import type { Comparison } from "./page";

const verdicts = ["All", "Held", "Larger here", "Smaller here", "No lead here"] as const;

type Filter = typeof verdicts[number];

function Sources({ row }: { row: Comparison }) {
  return <p className="claim-links"><a href={`/runs/${row.runName}`}>Our run</a><a href={row.url}>Maker’s page</a></p>;
}

function Detail({ row }: { row: Comparison }) {
  const { original, alternative, unit } = row;
  const values = [...original.values, ...alternative.values];
  const low = Math.log(Math.min(...values));
  const span = Math.log(Math.max(...values)) - low || 1;

  return (
    <div className="claim-detail" aria-live="polite">
      <strong>{alternative.name} against {original.name}</strong>
      <p>{row.job}</p>
      <em className="claim-stamp">{row.verdict}</em>
      <div className="claim-leads">
        <p><em>{times(row.maker)}</em>the maker says</p>
        <p><em>{times(row.ours)}</em>we timed</p>
      </div>
      {[original, alternative].map(({ name, values: samples }) => (
        <div key={name}>
          <div className="claim-dots">
            {samples.map((value, index) => (
              <i key={index} title={`${value} ${unit}`} style={{ left: `${2 + 96 * (Math.log(value) - low) / span}%` }} />
            ))}
          </div>
          <div className="claim-range"><b>{name}, {samples.length} runs</b><span>{measured(Math.min(...samples), unit)} to {measured(Math.max(...samples), unit)}</span></div>
        </div>
      ))}
      <p>Every dot is one of our runs on {day(row.date)}. Further {unit === "ms" ? "left" : "right"} is faster.</p>
      <Sources row={row} />
    </div>
  );
}

export function Board({ rows }: { rows: Comparison[] }) {
  const [filter, setFilter] = useState<Filter>("All");
  const [selected, setSelected] = useState("find-fd");
  const visible = rows.filter((row) => filter === "All" || row.verdict === filter);
  const leads = rows.flatMap(({ maker, ours }) => [maker, ours]);
  const low = Math.min(-0.06, Math.log10(Math.min(...leads)) - 0.03);
  const high = Math.max(3.44, Math.log10(Math.max(...leads)) + 0.08);
  const position = (lead: number) => 100 * (Math.log10(lead) - low) / (high - low);
  const ticks = Array.from({ length: Math.floor(high) + 1 }, (_, index) => 10 ** index);

  return (
    <>
      <div className="claim-filters" role="group" aria-label="Filter by verdict">
        {verdicts.map((key) => {
          const matches = rows.filter((row) => key === "All" || row.verdict === key);

          return (
            <button type="button" key={key} aria-pressed={key === filter} disabled={!matches.length} onClick={() => {
              setFilter(key);

              if (!matches.some((row) => row.slug === selected)) setSelected(matches[0]?.slug ?? "");
            }}>{key === "Held" ? "Within a quarter" : key} {matches.length}</button>
          );
        })}
      </div>
      <div className="claim-board" style={{ gridTemplateRows: `repeat(${visible.length + 2}, max-content)` }}>
        <div className="claim-axis"><div>{ticks.map((tick) => <span key={tick} style={{ left: `${position(tick)}%` }}>{tick.toLocaleString("en-US")}×</span>)}</div></div>
        {visible.map((row) => {
          const a = position(row.maker);
          const b = position(row.ours);
          const active = row.slug === selected;

          return (
            <Fragment key={row.slug}>
              <button type="button" className="claim-row" aria-pressed={active} onClick={() => setSelected(row.slug)}>
                <span>{row.original.name} → {row.alternative.name}</span>
                <span className="claim-track" role="img" aria-label={`Maker ${times(row.maker)}, ours ${times(row.ours)}`}>
                  {ticks.map((tick) => <span key={tick} style={{ left: `${position(tick)}%` }} />)}
                  <u style={{ left: `${Math.min(a,b)}%`, width: `${Math.abs(a-b)}%` }} />
                  <i style={{ left: `${a}%` }} /><i style={{ left: `${b}%` }} />
                </span>
              </button>
              {active && <Detail row={row} />}
            </Fragment>
          );
        })}
        <p className="claim-key"><span><i />Maker’s lead</span><span><i />Our lead</span>Log scale</p>
      </div>
      <noscript>
        <table className="claim-table">
          <thead><tr><th>Pair and sources</th><th>Maker</th><th>Ours</th><th>Verdict</th></tr></thead>
          <tbody>{rows.map((row) => <tr key={row.slug}><td>{row.original.name} → {row.alternative.name}<Sources row={row} /></td><td>{times(row.maker)}</td><td>{times(row.ours)}</td><td>{row.verdict}</td></tr>)}</tbody>
        </table>
      </noscript>
    </>
  );
}
