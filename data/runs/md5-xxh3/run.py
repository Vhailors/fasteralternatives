"""Runs hash.c twenty times. Run after setup.sh, in the same folder."""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from turns import count, idle, once, save

busy = idle()
times = {"MD5": [], "XXH3": []}
for _ in range(count(20)):
    for name, value in zip(times, once(["./hash"])[1].split()):
        times[name].append(float(value))
save("md5-xxh3", times, unit="GB/s", busy=busy)
