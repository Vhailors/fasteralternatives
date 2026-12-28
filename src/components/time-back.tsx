"use client";

import Image from "next/image";
import { useState } from "react";
import { measured } from "@/lib/format";
import type { Pair } from "@/lib/schema";
import styles from "./time-back.module.css";

const DAYS = 220;

const HOUR = 3_600_000;

const calendar = Array.from({ length: DAYS }, (_, i) => i + 1);

function Slider({ label, min = 1, max, value, show = String(value), change }: {
  label: string;
  min?: number;
  max: number;
  value: number;
  show?: string;
  change: (value: number) => void;
}) {
  return (
    <label>
      {label}<span aria-hidden="true">{show}</span>
      <input type="range" min={min} max={max} value={value} aria-valuetext={show} onChange={(event) => change(event.currentTarget.valueAsNumber)} />
    </label>
  );
}

function payback(day: number) {
  if (!day) return "All of it is time back";

  if (day > DAYS) return "Switching costs more than it gives back in a year";

  if (day === 1) return "The switch pays for itself on the first working day";

  return `The switch pays for itself on working day ${day}`;
}

export function TimeBack({ pair }: { pair: Pair }) {
  const { before, after, faster, replaces, job, slug } = pair;
  const [runs, setRuns] = useState(40);
  const [people, setPeople] = useState(5);
  const [hours, setHours] = useState(8);
  const [scale, setScale] = useState(0);
  // Each 100 steps multiplies the measured time by ten, up to one hour.
  const maxScale = Math.min(400, Math.ceil(100 * Math.log10(HOUR / before)));
  const run = scale === 0 ? before : Math.min(HOUR, before * 10 ** (scale / 100));
  const saved = run * (1 - after / before);
  const daily = Math.min(8, saved * runs / HOUR) * people;
  const year = daily * DAYS;
  const day = Math.ceil(hours / daily);
  const paying = Math.min(day, DAYS);
  const amount = year < 1 ? Math.round(year * 60) || "<1" : year < 10 ? year.toFixed(1) : Math.round(year);
  const unit = year < 1 ? "minute" : "hour";
  const total = `${unit}${Number(amount) === 1 || amount === "<1" ? "" : "s"} a year`;

  return (
    <div className={styles.block} role="group" aria-labelledby={`time-${slug}`}>
      <div className={styles.controls}>
        <h3 id={`time-${slug}`}><Image src="/ink-hourglass.webp" width="40" height="80" alt="" />What would {faster.name} give back?</h3>
        <noscript>These are example values. Turn on JavaScript to change them.</noscript>
        <Slider label="Runs a day, each person" max={200} value={runs} change={setRuns} />
        <Slider label="People" max={50} value={people} change={setPeople} />
        <Slider label="One run takes you" min={-100} max={maxScale} value={scale} change={setScale} show={`${measured(run, "ms")}${scale ? "" : ", as timed"}`} />
        <Slider label="Hours to switch" min={0} max={80} value={hours} change={setHours} show={`${hours} h`} />
        <p>These values stay on this page. Nothing you enter goes to a server.</p>
      </div>
      <div className={styles.result}>
        <div aria-live="polite" aria-atomic="true">
          <p className={styles.total}>
            <span className={styles.digits} aria-hidden="true">{[...String(amount)].map((digit, index) => <i key={index}>{digit}</i>)}</span>
            <span><span className={styles.hidden}>{amount} </span>{total}<br />for {people === 1 ? "one person" : `${people} people`}</span>
          </p>
          <p className={styles.pay}>{payback(day)}</p>
        </div>
        <div className={styles.year} role="img" aria-label={`${paying} working days paying for the switch, ${DAYS - paying} left for time back`}>
          {calendar.map((date) => <i key={date} className={date <= paying ? styles.cost : undefined} />)}
        </div>
        <p className={styles.key}><span><i className={styles.cost} />Paying for the switch</span><span><i />Time back</span>One square is a working day</p>
        <p>{job}: {measured(before, "ms")} with {replaces.name}, {measured(after, "ms")} with {faster.name}. {scale ? "The lead is timed. The run time is yours. Your files may give a different lead." : "Change the run time to try your own."}</p>
        <p>The estimate counts up to 8 hours per person per day for {DAYS} working days, before the time to switch.</p>
      </div>
    </div>
  );
}
