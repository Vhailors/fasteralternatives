import { PAIRS, toolUrl } from "@/lib/list";
import { claimOf, leadOf } from "@/lib/schema";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

const COLUMNS = ["pair", "kind", "replaces", "replaces version", "faster", "faster version", "job", "unit", "before", "after", "lead", "timed by", "machine", "date", "date of", "source", "maker's claim", "lead its maker claims", "where it does not win", "page", "maker date", "maker date of"];

const cell = (value: string | number) => `"${String(value).replaceAll('"', '""')}"`;

/** The pairs as a table. The jobs against Rust are in data.json. */
export function GET() {
  const rows = PAIRS.map((pair) => [
    pair.slug,
    pair.kind,
    pair.replaces.name,
    pair.replaces.version,
    pair.faster.name,
    pair.faster.version,
    pair.job,
    pair.unit,
    pair.before,
    pair.after,
    leadOf(pair).toFixed(2),
    pair.timedBy,
    pair.machine,
    pair.date,
    pair.dateOf,
    "url" in pair.source ? pair.source.url : `${SITE_URL}/runs/${pair.source.run}`,
    pair.claim?.url ?? "",
    claimOf(pair)?.lead.toFixed(2) ?? "",
    pair.catch,
    `${SITE_URL}${toolUrl(pair)}`,
    pair.claim?.date ?? "",
    pair.claim?.dateOf ?? "",
  ]);

  return new Response([COLUMNS, ...rows].map((row) => `${row.map(cell).join(",")}\r\n`).join(""), { headers: { "Content-Type": "text/csv; charset=utf-8" } });
}
