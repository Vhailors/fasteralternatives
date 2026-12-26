import { badgeLayout } from "@/lib/badge";
import { escapeXml } from "@/lib/format";
import { PAIRS } from "@/lib/list";
import type { Pair } from "@/lib/schema";

export const dynamic = "force-static";

export const dynamicParams = false;

export const generateStaticParams = () => PAIRS.map(({ slug }) => ({ file: `${slug}.svg` }));

function badge(pair: Pair) {
  const { lead, claim, leadWidth, claimWidth, left, width } = badgeLayout(pair);
  const title = escapeXml(`${pair.faster.name} is ${lead} ${claim} at one job: ${pair.job}`);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="20" viewBox="0 0 ${width} 20" role="img" aria-label="${title}">
<title>${title}</title>
<rect width="${width}" height="20" fill="#111"/>
<rect width="${left}" height="20" fill="#ffd60a"/>
<g text-anchor="middle" font-family="Verdana,Geneva,DejaVu Sans,sans-serif" font-size="11">
<text x="${left / 2}" y="14" fill="#111" font-weight="700" textLength="${leadWidth}" lengthAdjust="spacingAndGlyphs">${lead}</text>
<text x="${left + claimWidth / 2 + 7}" y="14" fill="#fff" textLength="${claimWidth}" lengthAdjust="spacingAndGlyphs">${escapeXml(claim)}</text>
</g>
</svg>`;
}

type Context = { params: Promise<{ file: string }> };

export async function GET(_request: Request, { params }: Context) {
  const { file } = await params;
  const pair = PAIRS.find(({ slug }) => `${slug}.svg` === file);

  if (!pair) return new Response("Not found", { status: 404 });

  return new Response(badge(pair), { headers: { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=86400" } });
}
