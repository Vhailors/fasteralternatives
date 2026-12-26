import { escapeXml, times } from "@/lib/format";
import { PAIRS } from "@/lib/list";
import { leadOf, type Pair } from "@/lib/schema";

export const dynamic = "force-static";

export const dynamicParams = false;

export const generateStaticParams = () => PAIRS.map(({ slug }) => ({ file: `${slug}.svg` }));

// Verdana's widths at 11 pixels, rounded, as README badges are usually drawn.
// Characters not listed take the average lowercase width.
const WIDTHS = new Map([[" ", 3.9], ["i", 3], ["l", 3], ["j", 3.8], ["t", 4.3], ["f", 3.9], ["r", 4.7], ["m", 10.7], ["w", 9], [".", 4], [",", 4], ["-", 5], ["×", 9]]);

const widthOf = (text: string) => Math.round([...text].reduce((sum, char) => sum + (WIDTHS.get(char) ?? 6.9), 0));

function badge(pair: Pair) {
  const lead = times(leadOf(pair));
  const claim = `as fast as ${pair.replaces.name}`;
  const [leadWidth, claimWidth] = [widthOf(lead), widthOf(claim)];
  const left = leadWidth + 14;
  const width = left + claimWidth + 14;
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
