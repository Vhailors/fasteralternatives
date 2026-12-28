import { mkdirSync, writeFileSync } from "node:fs";
import { createCanvas, GlobalFonts, loadImage } from "@napi-rs/canvas";

import data from "../data/list.json" with { type: "json" };
import { drawPoster, FORMATS } from "../src/lib/draw-poster.ts";
import { posterFor } from "../src/lib/poster.ts";
import { ListSchema } from "../src/lib/schema.ts";

const { pairs } = ListSchema.parse(data);

const { width, height } = FORMATS.Link;

const canvas = createCanvas(width, height);

const ctx = canvas.getContext("2d");

const image = await loadImage("public/art/hare.webp");

const display = "archivo-black-condensed";

const text = "archivo-narrow-var";

for (const name of [display, text]) {
  if (!GlobalFonts.registerFromPath(`src/fonts/${name}.woff2`, name)) throw new Error(`Cannot load ${name}`);
}

mkdirSync("public/posters", { recursive: true });

for (const pair of pairs) {
  const poster = posterFor(pair);
  drawPoster(ctx, poster, "Link", "Yellow", { display, text, hare: (x, y, w, h) => ctx.drawImage(image, x, y, w, h) });
  writeFileSync(`public${poster.url}`, canvas.toBuffer("image/png"));
}
