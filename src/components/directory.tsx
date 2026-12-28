"use client";

import Link from "next/link";
import { useRef, useState } from "react";

import { Bars, better } from "@/components/bars";
import { PairFacts } from "@/components/pair-facts";
import { SisterLink } from "@/components/sister-link";
import { slugOf, times } from "@/lib/format";
import { leadOf, type Pair } from "@/lib/schema";
import { KINDS, SISTERS, type Sister } from "@/lib/site";

const ART = {
  Blood: { src: "/art/heart.webp", alt: "Engraving of a heart", width: 118, height: 187 },
  Rattle: { src: "/art/maracas.webp", alt: "Engraving of two maracas", width: 150, height: 146 },
} as const;

function Ad({ to }: { to: Sister }) {
  return (
    <aside className="ad" aria-label={`Made with ${to}`}>
      <b>Made with {to}?</b>
      <img {...ART[to]} alt={ART[to].alt} loading="lazy" />
      <span>{SISTERS[to].says}</span>
      <SisterLink to={to} />
    </aside>
  );
}

function Entry({ pair }: { pair: Pair }) {
  const { replaces, faster, unit } = pair;
  const page = `/faster-than/${slugOf(replaces.name)}`;

  return (
    <details className="entry">
      <summary>
        <b>{replaces.name}</b>
        <em>{times(leadOf(pair))}</em>
        <span>
          {faster.name}
          {pair.dispute ? " (in dispute)" : ""}
        </span>
      </summary>
      <div className="entry-in">
        <p>
          {pair.job}. {better(unit)}
        </p>
        <Bars
          unit={unit}
          bars={[
            { label: replaces.name, value: pair.before },
            { label: faster.name, value: pair.after },
          ]}
        />
        <p className="catch">{pair.catch}</p>
        <PairFacts pair={pair} />
        <p className="entry-links">
          <Link href={page}>The page of this pair</Link>
          <Link href={`${page}#dispute-${pair.slug}`}>Dispute this row</Link>
        </p>
      </div>
    </details>
  );
}

type Contender = { slug: string; name: string; wins: number };

type Props = { pairs: readonly Pair[]; names: readonly Contender[] };

const byName = new Intl.Collator("en", { sensitivity: "base" });

/** The whole list. The server draws it in full, so it reads and opens with scripts off; scripts add the look-up and the order. */
export function Directory({ pairs, names }: Props) {
  const [wanted, setWanted] = useState("");
  const [order, setOrder] = useState<"kind" | "name">("kind");
  const list = useRef<HTMLDivElement>(null);
  const word = wanted.trim().toLowerCase();

  const found = pairs.filter((pair) => {
    const kind = KINDS.find((candidate) => candidate.kind === pair.kind);

    return [pair.replaces.name, pair.faster.name, kind?.name ?? ""].join("\n").toLowerCase().includes(word);
  });

  const languages = word ? names.filter(({ name }) => name.toLowerCase().includes(word)) : [];

  const openFirst = (event: React.SubmitEvent) => {
    event.preventDefault();
    const [first] = list.current?.getElementsByTagName("details") ?? [];

    if (!first) return;
    first.open = true;
    first.querySelector("summary")?.focus();
  };

  return (
    <>
      <form className="look wrap" role="search" onSubmit={openFirst}>
        <label>
          Look up what you use
          <input type="search" name="q" placeholder="Blender" autoComplete="off" maxLength={40} value={wanted} onChange={(event) => setWanted(event.target.value)} />
        </label>
        <div className="order" role="group" aria-label="Order">
          <button type="button" aria-pressed={order === "kind"} onClick={() => setOrder("kind")}>
            By kind
          </button>
          <button type="button" aria-pressed={order === "name"} onClick={() => setOrder("name")}>
            A to Z
          </button>
        </div>
        <Link className="look-add" href="/check">Project check</Link>
        <Link className="look-add" href="/add">
          Add a pair
        </Link>
      </form>

      <div className="cols wrap" ref={list}>
        {order === "kind"
          ? KINDS.map(({ kind, name }, at) => {
              const mine = found.filter((pair) => pair.kind === kind);

              return (
                <section key={kind} hidden={mine.length === 0}>
                  <h2>
                    <Link href={`/kind/${kind}`}>{name}</Link>
                  </h2>
                  {mine.map((pair) => (
                    <Entry key={pair.slug} pair={pair} />
                  ))}
                  {kind === "languages" && !word ? (
                    <p className="entry entry-more">
                      <Link href="/languages">
                        <b>Is it faster than Rust?</b>
                        <span>{names.length} languages and frameworks</span>
                      </Link>
                    </p>
                  ) : null}
                  {at === 2 && !word ? <Ad to="Blood" /> : null}
                </section>
              );
            })
          : found.toSorted((a, b) => byName.compare(a.replaces.name, b.replaces.name)).map((pair) => <Entry key={pair.slug} pair={pair} />)}

        {languages.length > 0 ? (
          <section>
            <h2>
              <Link href="/languages">Against Rust</Link>
            </h2>
            {languages.map(({ slug, name, wins }) => (
              <p key={slug} className="entry entry-more">
                <Link href={`/languages/${slug}`}>
                  <b>Is {name} faster than Rust?</b>
                  <span>Ahead in {wins} jobs</span>
                </Link>
              </p>
            ))}
          </section>
        ) : null}

        {word ? null : (
          <>
            {order === "name" ? <Ad to="Blood" /> : null}
            <Ad to="Rattle" />
          </>
        )}

        {found.length === 0 && languages.length === 0 ? (
          <p className="none" role="status">
            Nothing listed for “{wanted.trim()}” yet. <Link href="/add">Add a pair</Link>, with a link to the run.
          </p>
        ) : null}
      </div>
    </>
  );
}
