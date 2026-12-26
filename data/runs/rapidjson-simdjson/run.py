"""Reads twitter.json into C++ types with simdjson's own test. Run after setup.sh, in the same folder."""
import re
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from turns import count, idle, once, save

test = str(next(path for path in pathlib.Path("build").rglob("benchmark_parsing_twitter") if path.is_file()))
busy = idle()
times = {"RapidJSON": [], "simdjson": []}
for _ in range(count(10)):
    text = once([test])[1].decode()
    for name in times:
        speeds = [float(speed) for label, speed in re.findall(r"^(.*?):?\s+([\d.]+) MB/s", text, re.M) if name.lower() in label.lower()]
        times[name].append(max(speeds) / 1000)
save("rapidjson-simdjson", times, unit="GB/s", busy=busy, output=text.splitlines())
