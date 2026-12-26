"""Compresses 212 MB in memory at level 1, on one thread, with the tool zstd's own page names.
Run after setup.sh, in the same folder. One run is the best of what lzbench repeats in three seconds."""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from turns import count, idle, once, save

NAMES = {"zlib": "zlib", "zstd": "zstd"}
busy = idle()
times, versions = {name: [] for name in NAMES}, {}
for _ in range(count(10)):
    _, text = once(["lzbench/lzbench", "-ezlib,1/zstd,1", "-t3,1", "-o4", "silesia.tar"])
    for line in text.decode().splitlines():
        cells = line.split(",")
        for name in NAMES:
            if cells[0].startswith(name + " "):
                times[name].append(float(cells[1]))
                versions[name] = cells[0]
save("zlib-zstd", times, unit="MB/s", busy=busy, versions=versions)
