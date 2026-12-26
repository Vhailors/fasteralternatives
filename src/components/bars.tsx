import { measured } from "@/lib/format";
import type { Unit } from "@/lib/schema";

type Bar = { label: string; value: number };

/** Every measured value to one scale, so the lengths compare. */
export function Bars({ bars, unit }: { bars: readonly Bar[]; unit: Unit }) {
  const longest = Math.max(...bars.map(({ value }) => value));

  return (
    <ul className="bars">
      {bars.map(({ label, value }) => (
        <li key={label}>
          <span>
            {label}, {measured(value, unit)}
          </span>
          <i style={{ width: `${((value / longest) * 100).toFixed(2)}%` }} />
        </li>
      ))}
    </ul>
  );
}

export const better = (unit: Unit) => (unit === "ms" ? "Shorter is better." : "Longer is better.");
