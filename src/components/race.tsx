"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { measured } from "@/lib/format";
import styles from "./race.module.css";

const factors = [2, 3, 4, 5, 8, 10, 15, 20, 30, 40, 50, 80, 100, 150, 200, 300, 500, 1000, 2000];

function playback(last: number) {
  if (last < 2500) {
    const factor = factors.find((n) => last * n >= 2500) ?? Math.ceil(2500 / last);

    return { speed: 1 / factor, label: `Slowed down ${factor} times` };
  }

  if (last > 9000) {
    const factor = factors.find((n) => last / n <= 9000) ?? Math.ceil(last / 9000);

    return { speed: factor, label: `Sped up ${factor} times` };
  }

  return { speed: 1, label: "Real time" };
}

function Lane({ name, hare, progress, reading }: { name: string; hare: boolean; progress: number; reading: string }) {
  return (
    <div className={styles.lane}>
      <div className={styles.label}><em>{name}</em>{reading}</div>
      <div className={styles.track} aria-hidden="true">
        <div style={{ transform: `scaleX(${progress})` }} />
        <Image
          src={hare ? "/art/hare.webp" : "/art/tortoise.webp"}
          alt=""
          width={hare ? 1100 : 692}
          height={hare ? 338 : 300}
          style={{ left: `${progress * 100}%`, transform: `translateX(${-progress * 100}%)` }}
        />
      </div>
    </div>
  );
}

const strokes = ["M6 3v36", "M16 3v36", "M26 3v36", "M36 3v36", "M0 34 43 8"];

function Tally({ total, done }: { total: number; done: number }) {
  return (
    <div className={styles.tally} aria-hidden="true">
      {Array.from({ length: Math.ceil(Math.min(total, 100) / 5) }, (_, group) => (
        <svg key={group} viewBox="0 0 46 42" width="46" height="42">
          {strokes.slice(0, total - group * 5).map((d, index) => (
            <path key={d} d={d} opacity={group * 5 + index < done ? 1 : 0.13} />
          ))}
        </svg>
      ))}
      {total > 100 && <em>and {Math.max(0, done - 100).toLocaleString("en-US")} more</em>}
    </div>
  );
}

type Props = { job: string; fast: string; slow: string; first: number; last: number; lead: number };

export function Race({ job, fast, slow, first, last, lead }: Props) {
  const [bars, setBars] = useState(false);
  const [elapsed, setElapsed] = useState<number | null>(null);
  const frame = useRef(0);
  const { speed, label } = playback(last);
  const resting = elapsed === null;
  const time = elapsed ?? first;
  const running = !resting && time < last;
  const share = `${Number((100 / lead).toFixed(lead > 100 ? 2 : lead > 10 ? 1 : 0))}% of the way`;
  const total = Math.floor(lead + 1e-9);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  function start() {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const startTime = performance.now();

    function tick(now: number) {
      const next = reduced.matches ? last : Math.min(last, Math.max(0, now - startTime) * speed);
      setElapsed(next);

      if (next < last) frame.current = requestAnimationFrame(tick);
    }

    tick(startTime);
  }

  return (
    <figure className={styles.race} aria-label={`${fast} and ${slow} race`}>
      <figcaption>{job}</figcaption>
      <div className={styles.board} data-bars={bars}>
        <Lane name={fast} hare progress={Math.min(1, time / first)} reading={time >= first ? measured(first, "ms") : ""} />
        <Lane name={slow} hare={false} progress={time / last} reading={resting ? share : time >= last ? measured(last, "ms") : ""} />
        <div className={styles.footer}>
          <button type="button" onClick={start} disabled={running}>{running ? "Running" : resting ? "Start the race" : "Run it again"}</button>
          <em role="timer">{measured(time, "ms")}</em>
          <b>{resting ? `The moment ${fast} is done` : label}</b>
          <div className={styles.options} role="group" aria-label="Runners">
            <button type="button" aria-pressed={!bars} onClick={() => setBars(false)}>Hare and tortoise</button>
            <button type="button" aria-pressed={bars} onClick={() => setBars(true)}>Plain bars</button>
          </div>
        </div>
      </div>
      <em>{total > 1 ? `${fast} finishes ${total.toLocaleString("en-US")} times while ${slow} finishes once` : `${fast} is done when ${slow} is ${share}`}</em>
      {total > 1 && <Tally total={total} done={running ? Math.floor(time / first) : total} />}
    </figure>
  );
}
