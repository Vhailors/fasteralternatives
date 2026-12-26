import { LIST } from "@/lib/list";
import { leadOf } from "@/lib/schema";
import { DATA_LICENCE, SITE_NAME, SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

/** The whole list, with the lead worked out so nobody has to know which units shrink. */
export function GET() {
  return Response.json({
    about: `${SITE_URL}/rules`,
    licence: DATA_LICENCE.url,
    credit: `${SITE_NAME}, ${SITE_URL}`,
    updated: LIST.updated,
    pairs: LIST.pairs.map((pair) => ({ ...pair, lead: Number(leadOf(pair).toFixed(2)) })),
    languages: LIST.languages,
  });
}
