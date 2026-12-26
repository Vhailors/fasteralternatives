import type { Unit } from "./schema";

/** "8.5×". Close leads keep two decimals, because that is where they differ. */
export function times(lead: number): string {
  if (lead < 2) return `${lead.toFixed(2)}×`;

  if (lead < 100) return `${Number(lead.toFixed(1))}×`;

  return `${Math.round(lead).toLocaleString("en-US")}×`;
}

/** A measured value with its unit: "1.35 s", "159 ms", "890,397 a second". */
export function measured(value: number, unit: Unit): string {
  if (unit === "requests/s") return `${value.toLocaleString("en-US")} a second`;

  if (unit !== "ms") return `${value.toLocaleString("en-US")} ${unit}`;

  if (value >= 1000) return `${Number((value / 1000).toFixed(value < 10_000 ? 2 : 1))} s`;

  return `${Number(value.toPrecision(3))} ms`;
}

/** "24 December 2026" */
export const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export const slugOf = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const escapeXml = (text: string) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

/** Joins names as a sentence does: "A, B and C". */
export const listed = (names: readonly string[]) => new Intl.ListFormat("en-GB", { type: "conjunction" }).format(names);
