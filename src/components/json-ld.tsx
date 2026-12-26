import type { SchemaNode } from "@/lib/structured-data";

/** Structured data of one page. `<` is escaped so no text from the list can close the element. */
export function JsonLd({ graph }: { graph: readonly SchemaNode[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c") }} />;
}
