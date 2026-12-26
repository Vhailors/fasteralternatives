"""Times commands in turn, so a slow moment hits every side the same. Each run.py here uses it.

Every command writes to a pipe that is read to its end: some tools stop early when they see /dev/null.
"""
import datetime
import json
import os
import pathlib
import statistics
import subprocess
import time


def cpu():
    """Seconds this computer has worked and, on a virtual one, waited for its host, over all cores."""
    fields = [int(field) for field in pathlib.Path("/proc/stat").read_text().split("\n")[0].split()[1:]]
    tick = os.sysconf("SC_CLK_TCK")
    return (sum(fields[:3]) + sum(fields[5:7])) / tick, fields[7] / tick


def idle(seconds=5):
    """Share of the cores that others keep busy. Above 5% the times are not worth taking."""
    before = cpu()[0]
    time.sleep(seconds)
    share = (cpu()[0] - before) / seconds / os.cpu_count()
    if share > 0.05 and not os.environ.get("TRY_OUT"):
        raise SystemExit(f"This computer is {share:.0%} busy. Close what runs, then try again.")
    return share


def count(rounds):
    """TRY_OUT=1 checks that a script works: one round on a computer that may be busy. Its times mean nothing."""
    return 1 if os.environ.get("TRY_OUT") else rounds


def once(command, ok=(0,), prepare=None, **options):
    if prepare:
        subprocess.run(prepare, check=True, capture_output=True, **options)
    start = time.perf_counter()
    done = subprocess.run(command, stdout=subprocess.PIPE, stderr=subprocess.PIPE, **options)
    spent = (time.perf_counter() - start) * 1000
    if done.returncode not in ok:
        raise SystemExit(f"{command} ended with {done.returncode}: {done.stderr[-2000:].decode(errors='replace')}")
    return spent, done.stdout


def turns(commands, rounds=10, warm=2, ok=(0,), **options):
    """Milliseconds of every command, round by round. The first rounds fill the disk cache and are thrown away."""
    times = {name: [] for name in commands}
    warm = count(warm) if warm else 0
    for turn in range(warm + count(rounds)):
        for name, command in commands.items():
            spent, _ = once(command, ok, **options)
            if turn >= warm:
                times[name].append(spent)
    return times


def save(slug, times, unit="ms", **facts):
    """Writes every single time, with the machine and the day, and prints the middle ones."""
    model = next(line.split(":")[1].strip() for line in open("/proc/cpuinfo") if line.startswith("model name"))
    system = next(line.split("=")[1].strip().strip('"') for line in open("/etc/os-release") if line.startswith("PRETTY_NAME"))
    results = {
        name: dict(median=statistics.median(values), lowest=min(values), highest=max(values), runs=len(values), all=[round(value, 3) for value in values])
        for name, values in times.items()
    }
    raw = dict(date=datetime.date.today().isoformat(), processor=model, cores=os.cpu_count(), system=system, unit=unit, results=results, **facts)
    folder = pathlib.Path(os.environ.get("RESULTS", "results"))
    folder.mkdir(parents=True, exist_ok=True)
    (folder / f"{slug}.json").write_text(json.dumps(raw, indent=1) + "\n")
    for name, result in results.items():
        print(f"{slug}: {name}: {result['median']:.4g} {unit} ({result['lowest']:.4g} to {result['highest']:.4g}, {result['runs']} runs)")
