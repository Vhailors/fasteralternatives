"use client";

import { useEffect, useRef, useState } from "react";

import { drawPoster, FORMATS, type Paper, type Format } from "@/lib/draw-poster";
import type { Poster } from "@/lib/poster";

function Choices<T extends string>({ label, options, value, choose }: { label: string; options: T[]; value: T; choose: (option: T) => void }) {
  return (
    <div className="order" role="group" aria-label={label}>
      {options.map((option) => (
        <button key={option} type="button" aria-pressed={option === value} onClick={() => choose(option)}>{option}</button>
      ))}
    </div>
  );
}

function Preview({ poster }: { poster: Poster }) {
  const [format, setFormat] = useState<Format>("Link");
  const [paper, setPaper] = useState<Paper>("Yellow");
  const [status, setStatus] = useState("loading");
  const canvas = useRef<HTMLCanvasElement>(null);
  const { width, height } = FORMATS[format];

  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    const image = new Image();
    image.src = "/art/hare.webp";
    const styles = getComputedStyle(document.documentElement);
    // Next also lists a local fallback face, which may not exist on this device.
    const display = styles.getPropertyValue("--display").split(",", 1)[0];
    const text = styles.getPropertyValue("--text").split(",", 1)[0];
    let active = true;

    async function paint() {
      if (!ctx || !display || !text) throw new Error("Poster assets unavailable");
      await Promise.all([image.decode(), document.fonts.load(`84px ${display}`), document.fonts.load(`700 37px ${text}`)]);

      if (!active) return;
      drawPoster(ctx, poster, format, paper, {
        display, text,
        hare(x, y, w, h) {
          ctx.save();

          if (paper === "Black") ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
          ctx.drawImage(image, x, y, w, h);

          if (paper === "Black") {
            ctx.globalCompositeOperation = "source-in";
            ctx.fillStyle = "#ffd60a";
            ctx.fillRect(x, y, w, h);
            ctx.globalCompositeOperation = "destination-over";
            ctx.fillStyle = "#111";
            ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
          }

          ctx.restore();
        },
      });
      setStatus(`${format}-${paper}`);
    }

    paint().catch(() => { if (active) setStatus("failed"); });

    return () => { active = false; };
  }, [poster, format, paper]);

  function save() {
    if (!canvas.current) return;
    const link = document.createElement("a");
    link.download = `${poster.slug}-${format.toLowerCase()}-${paper.toLowerCase()}.png`;
    link.href = canvas.current.toDataURL();
    link.click();
  }

  if (status === "failed") return <a download href={poster.url}>Save the yellow link picture</a>;

  return (
    <div className="poster">
      <canvas ref={canvas} width={width} height={height} role="img" aria-label={poster.alt} style={{ maxWidth: format === "Story" ? 300 : format === "Square" ? 430 : 720 }} />
      <div>
        <Choices<Format> label="Shape" options={["Link", "Square", "Story"]} value={format} choose={setFormat} />
        <Choices<Paper> label="Paper" options={["Yellow", "White", "Black"]} value={paper} choose={setPaper} />
        <p aria-live="polite">{width} × {height} pixels</p>
        <button className="go" type="button" onClick={save} disabled={status !== `${format}-${paper}`}>Save PNG</button>
      </div>
    </div>
  );
}

export function SavePicture({ poster }: { poster: Poster }) {
  const [opened, setOpened] = useState(false);

  return (
    <details className="dispute" onToggle={(event) => { if (event.currentTarget.open) setOpened(true); }}>
      <summary>Save picture</summary>
      {opened ? <Preview poster={poster} /> : <a download href={poster.url}>Save the yellow link picture</a>}
    </details>
  );
}
