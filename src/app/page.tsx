import { Directory } from "@/components/directory";
import { JsonLd } from "@/components/json-ld";
import { LIST, NAMES, PAIRS, TOOLS, toolUrl } from "@/lib/list";
import { pageMetadata } from "@/lib/page-metadata";
import { DATA_LICENCE, DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import { PUBLISHER, itemList } from "@/lib/structured-data";

const TITLE = `${SITE_NAME}: what outruns the tools you use`;

export const metadata = { ...pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/" }), title: { absolute: TITLE } };

export default function Home() {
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
            PAIRS.map((pair) => ({ name: `${pair.replaces.name}: ${pair.faster.name}`, path: toolUrl(pair) })),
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
          <p>{TOOLS.length} tools you may use today, and what outruns each one</p>
        </div>
      </div>
      <p className="wrap scope">Each lead applies to one job. If your work differs, check the run before switching tools. A faster build, for example, says nothing about how fast the program runs.</p>
      <Directory pairs={PAIRS} names={NAMES.map(({ slug, name, wins }) => ({ slug, name, wins: wins.length }))} />
    </>
  );
}
