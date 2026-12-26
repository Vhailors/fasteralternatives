"""The ten group-by questions of db-benchmark, with its own scripts, first try each, added up. Run after setup.sh, in the same folder."""
import csv
import os
import pathlib
import subprocess
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from turns import count, idle, save

DATA = f"G1_{os.environ.get('ROWS', '1e8')}_1e2_0_0"
busy = idle()
times = {"Polars": [], "DuckDB": []}
for turn in range(count(5)):
    for name in times:
        log = pathlib.Path(f"times-{name}-{turn}.csv").resolve()
        log.unlink(missing_ok=True)
        facts = dict(SRC_DATANAME=DATA, MACHINE_TYPE="own", CSV_TIME_FILE=str(log), SPILL_DIR=os.path.abspath("spill"))
        subprocess.run([os.path.abspath("env/bin/python"), f"{name.lower()}/groupby-{name.lower()}.py"], cwd="bench", env={**os.environ, **facts}, check=True, stdout=subprocess.DEVNULL)
        first = [float(row["time_sec"]) for row in csv.DictReader(log.open()) if row["run"] == "1"]
        if len(first) != 10:
            raise SystemExit(f"{name} answered {len(first)} of 10 questions")
        times[name].append(sum(first) * 1000)
save("polars-duckdb", times, busy=busy, data=DATA)
