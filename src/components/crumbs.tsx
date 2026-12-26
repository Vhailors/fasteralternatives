import Link from "next/link";

import { JsonLd } from "@/components/json-ld";
import { breadcrumbs, type Crumb } from "@/lib/structured-data";

/** Where this page sits. The last step is the page itself, so it is not a link. */
export function Crumbs({ trail }: { trail: readonly Crumb[] }) {
  return (
    <nav className="crumbs" aria-label="Where you are">
      <JsonLd graph={[breadcrumbs(trail)]} />
      <Link href="/">All tools</Link>
      {trail.map(({ name, path }, at) => (at === trail.length - 1 ? <span key={path}>{name}</span> : <Link key={path} href={path}>{name}</Link>))}
    </nav>
  );
}
