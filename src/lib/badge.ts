import { times } from "./format";
import { leadOf, type Pair } from "./schema";

// Verdana's widths at 11 pixels, rounded, as README badges are usually drawn.
// Characters not listed take the average lowercase width.
const WIDTHS = new Map([[" ", 3.9], ["i", 3], ["l", 3], ["j", 3.8], ["t", 4.3], ["f", 3.9], ["r", 4.7], ["m", 10.7], ["w", 9], [".", 4], [",", 4], ["-", 5], ["×", 9]]);

const widthOf = (text: string) => Math.round([...text].reduce((sum, char) => sum + (WIDTHS.get(char) ?? 6.9), 0));

export function badgeLayout(pair: Pair) {
  const lead = times(leadOf(pair));
  const claim = `as fast as ${pair.replaces.name}`;
  const [leadWidth, claimWidth] = [widthOf(lead), widthOf(claim)];
  const left = leadWidth + 14;
  const width = left + claimWidth + 14;

  return { lead, claim, leadWidth, claimWidth, left, width };
}
