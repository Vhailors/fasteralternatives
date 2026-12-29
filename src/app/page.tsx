import Link from "next/link";

import { Directory } from "@/components/directory";
import { JsonLd } from "@/components/json-ld";
import { day, measured } from "@/lib/format";
import { LIST, NAMES, PAIRS, TOOLS } from "@/lib/list";
import { pageMetadata } from "@/lib/page-metadata";
import { DATA_LICENCE, DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import { PUBLISHER, itemList } from "@/lib/structured-data";

const TITLE = `${SITE_NAME}: what outruns the tools you use`;

export const metadata = { ...pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/" }), title: { absolute: TITLE } };

export default function Home() {
  const example = PAIRS.find(({ slug }) => slug === "find-fd");

  return (
    <>
      <JsonLd
        graph={[
          {
            "@type": "Dataset",
            "@id": `${SITE_URL}/#dataset`,
            name: `${SITE_NAME}: measured leads`,
            description: "Pairs of tools with both measured times, who timed them, versions, machine, date and source, and jobs in which languages and frameworks were timed against Rust.",
            url: `${SITE_URL}/`,
            dateModified: LIST.updated,
            isAccessibleForFree: true,
            license: DATA_LICENCE.url,
            creator: { "@id": PUBLISHER["@id"] },
            distribution: [
              { "@type": "DataDownload", encodingFormat: "application/json", contentUrl: `${SITE_URL}/data.json` },
              { "@type": "DataDownload", encodingFormat: "text/csv", contentUrl: `${SITE_URL}/data.csv` },
            ],
          },
          itemList(
            "Tools with a faster alternative",
            TOOLS.map(({ name, slug }) => ({ name, path: `/faster-than/${slug}` })),
          ),
        ]}
      />
      <div className="mast">
        <div className="wrap">
          <img src="/art/hare.webp" alt="" width={1100} height={338} fetchPriority="high" />
          <h1>
            Faster <br />
            alternatives
          </h1>
          <p>A software benchmark directory comparing two tools on the same job, in one run on the same machine.</p>
        </div>
      </div>
      <p className="wrap scope">
        {example ? <>{example.faster.name} took {measured(example.after, example.unit)} and {example.replaces.name} {measured(example.before, example.unit)} to {example.job.toLowerCase()}. <Link href="/faster-than/find">See the run from {day(example.date)}</Link>. </> : null}
        Each lead applies to one job. <Link href="/software-benchmark-directory">Which benchmark directory fits your question?</Link>
      </p>
      <Directory pairs={PAIRS} names={NAMES.map(({ slug, name, wins }) => ({ slug, name, wins: wins.length }))} />
    </>
  );
}
