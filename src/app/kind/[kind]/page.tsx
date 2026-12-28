import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Crumbs } from "@/components/crumbs";
import { JsonLd } from "@/components/json-ld";
import { PairList } from "@/components/pair-list";
import { listed } from "@/lib/format";
import { NAMES, PAIRS, TOOLS, toolUrl } from "@/lib/list";
import { pageMetadata } from "@/lib/page-metadata";
import { pairOrigin } from "@/lib/sentence";
import { KINDS } from "@/lib/site";
import { itemList } from "@/lib/structured-data";

export const dynamicParams = false;

export const generateStaticParams = () => KINDS.map(({ kind }) => ({ kind }));

type Props = { params: Promise<{ kind: string }> };

const kindAt = async (params: Props["params"]) => {
  const { kind } = await params;

  return KINDS.find((candidate) => candidate.kind === kind);
};

const pairsOf = (kind: string) => PAIRS.filter((pair) => pair.kind === kind);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const kind = await kindAt(params);

  if (!kind) return {};

  const names = pairsOf(kind.kind)
    .slice(0, 3)
    .map((pair) => `${pair.faster.name} for ${pair.replaces.name}`);

  return pageMetadata({ title: `Faster ${kind.about}`, description: `Faster ${kind.about}, with measured results and a link to each run: ${listed(names)}.`, path: `/kind/${kind.kind}` });
}

export default async function KindPage({ params }: Props) {
  const kind = await kindAt(params);

  if (!kind) notFound();
  const pairs = pairsOf(kind.kind);
  const tools = TOOLS.filter((tool) => tool.kind === kind.kind);

  return (
    <article className="page wrap">
      <Crumbs trail={[{ name: kind.name, path: `/kind/${kind.kind}` }]} />
      {tools.length > 1 ? <JsonLd graph={[itemList(`Faster ${kind.about}`, tools.map(({ name, slug }) => ({ name, path: `/faster-than/${slug}` })))]} /> : null}
      <h1>Faster {kind.about}</h1>
      <p className="answer">
        {kind.kind === "3d"
          ? "If your script starts Blender for every edit, Baku can save that startup time by keeping the scene open. We moved and resized one object out of 400, then saved the scene. The run tells you nothing about rendering speed or the time you would save if Blender already stays open."
          : "What people use now, what outruns it, and at which job."}
      </p>
      <PairList pairs={pairs} />
      <section className="text">
        <h2>When the result may change</h2>
        <ul>
          {pairs.map((pair) => (
            <li key={pair.slug}>
              <Link href={`${toolUrl(pair)}#${pair.slug}`}>{pair.replaces.name} and {pair.faster.name}</Link>: {pair.catch} {pairOrigin(pair)}
            </li>
          ))}
        </ul>
      </section>
      {kind.kind === "languages" ? (
        <p className="chain">
          {NAMES.length} languages and frameworks beat Rust in three jobs or more: <Link href="/languages">see which, and at what</Link>.
        </p>
      ) : null}
      <p className="chain">
        Something missing? <Link href="/add">Add a pair</Link>, with a link to the run.
      </p>
      <nav className="kinds" aria-label="Kinds of tools">
        {KINDS.filter((other) => other.kind !== kind.kind).map((other) => (
          <Link key={other.kind} href={`/kind/${other.kind}`}>
            {other.name}
          </Link>
        ))}
      </nav>
    </article>
  );
}
