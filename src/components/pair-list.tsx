import Link from "next/link";

import { times } from "@/lib/format";
import { toolUrl } from "@/lib/list";
import { leadOf, type Pair } from "@/lib/schema";

/** Pairs as links to their pages. */
export function PairList({ pairs }: { pairs: readonly Pair[] }) {
  return (
    <ul className="rows">
      {pairs.map((pair) => (
        <li key={pair.slug}>
          <Link href={toolUrl(pair)}>
            <b>
              {pair.replaces.name} <span>to {pair.faster.name}</span>
            </b>
            <em>{times(leadOf(pair))}</em>
            <span>{pair.job}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
