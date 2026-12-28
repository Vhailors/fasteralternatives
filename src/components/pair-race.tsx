import { leadOf, type Pair } from "@/lib/schema";
import { Race } from "./race";

// Keep the workload in the job when the benchmark already specifies one.
function workload({ slug, unit }: Pair) {
  if (slug === "jmeter-oximeter") return { amount: 50_000, label: "" };

  if (slug === "libdeflate-rattle-zlib") return { amount: 121, label: "" };

  switch (unit) {
    case "requests/s": return { amount: 1_000_000, label: "one million requests" };
    case "MB/s": return { amount: 1000, label: "1,000 MB" };
    case "MiB/s": return { amount: 1000, label: "1,000 MiB" };
    case "GB/s": return { amount: 1, label: "1 GB" };
    case "ms": return { amount: 0, label: "" };
  }
}

export function PairRace({ pair }: { pair: Pair }) {
  const { amount, label } = workload(pair);
  const duration = (value: number) => pair.unit === "ms" ? value : amount * 1000 / value;

  return (
    <Race
      job={label ? `${pair.job}: the time for ${label}` : pair.job}
      fast={pair.faster.name}
      slow={pair.replaces.name}
      first={duration(pair.after)}
      last={duration(pair.before)}
      lead={leadOf(pair)}
    />
  );
}
