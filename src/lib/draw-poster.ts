import type { Poster } from "./poster";

export const FORMATS = {
  Link: { width: 1200, height: 630, hareWidth: 612, hareTop: 49, leadSize: 263, titleY: 313, jobY: 378, barsEnd: 526, footer: 74 },
  Square: { width: 1080, height: 1080, hareWidth: 860, hareTop: 552, leadSize: 378, titleY: 425, jobY: 501, barsEnd: 978, footer: 79 },
  Story: { width: 1080, height: 1920, hareWidth: 1010, hareTop: 946, leadSize: 480, titleY: 605, jobY: 720, barsEnd: 1630, footer: 132 },
};

export type Format = keyof typeof FORMATS;

export type Paper = "Yellow" | "White" | "Black";

type Pen = Pick<CanvasRenderingContext2D, "font" | "fillRect" | "fillText" | "measureText"> & { fillStyle: string | object };

type Art = { display: string; text: string; hare: (x: number, y: number, width: number, height: number) => void };

/** The static link picture and the browser's full-size previews use the same drawing. */
export function drawPoster(ctx: Pen, poster: Poster, format: Format, paper: Paper, art: Art) {
  const { width, height, hareWidth, hareTop, leadSize, titleY, jobY, barsEnd, footer } = FORMATS[format];
  const dark = paper === "Black";
  const ink = dark ? "#ffd60a" : "#111";
  const margin = 44;
  const space = width - 2 * margin;
  const wide = format === "Link";
  const tall = format === "Story";

  ctx.fillStyle = { Yellow: "#ffd60a", White: "#fff", Black: "#111" }[paper];
  ctx.fillRect(0, 0, width, height);
  art.hare(width - hareWidth - 14, hareTop, hareWidth, hareWidth * 338 / 1100);
  ctx.fillStyle = ink;

  function fit(text: string, size: number, room: number, display = false) {
    const font = (px: number) => display ? `${px}px ${art.display}` : `700 ${px}px ${art.text}`;
    ctx.font = font(size);
    const measured = ctx.measureText(text).width;

    if (measured > room) ctx.font = font(Math.floor(size * room / measured));
  }

  fit(poster.lead, leadSize, wide ? 515 : space, true);
  ctx.fillText(poster.lead, margin, wide ? 222 : format === "Square" ? 313 : 446);
  fit(poster.title, wide ? 84 : 102, space, true);
  ctx.fillText(poster.title, margin, titleY);

  // Keep the job on one line on links, but give stories room for a second line.
  const split = tall && poster.job.length > 32 ? poster.job.indexOf(" ", Math.floor(poster.job.length / 2)) : -1;
  const lines = split < 0 ? [poster.job] : [poster.job.slice(0, split), poster.job.slice(split + 1)];

  for (const [index, line] of lines.entries()) {
    fit(line, wide ? 37 : tall ? 64 : 48, space);
    ctx.fillText(line, margin, jobY + index * 80);
  }

  const barHeight = tall ? 64 : 40;
  const labelSize = wide ? 33 : tall ? 54 : 41;
  ctx.font = `700 ${labelSize}px ${art.text}`;
  const longest = Math.max(...poster.bars.map(({ label }) => ctx.measureText(label).width));
  const track = Math.max(space * 0.32, Math.min(space * 0.62, space - longest - 20));

  for (const [index, bar] of poster.bars.entries()) {
    const y = barsEnd - barHeight - (1 - index) * (barHeight + 16);
    const length = Math.max(2, track * bar.fraction);
    ctx.fillRect(margin, y, length, barHeight);
    fit(bar.label, labelSize, space - track - 20);
    ctx.fillText(bar.label, margin + length + 20, y + barHeight / 2 + labelSize * 0.32);
  }

  ctx.fillRect(0, height - footer, width, footer);
  ctx.fillStyle = dark ? "#111" : "#ffd60a";
  const size = wide ? 30 : tall ? 49 : 36;
  const baseline = height - footer / 2 + size * 0.33;
  fit(poster.address, size, space * 0.45);
  ctx.fillText(poster.address, margin, baseline);
  fit(poster.credit, size, space * 0.52);
  ctx.fillText(poster.credit, width - margin - ctx.measureText(poster.credit).width, baseline);
}
