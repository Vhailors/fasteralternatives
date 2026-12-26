"""Runs the benchmark's own nine page updates for the entries below. Run after setup.sh, in the same folder.
Left out: entries the benchmark marks with note 772, hand-written page updates.
chrome.sh starts Chrome, with the same settings for every entry."""
import json
import os
import pathlib
import subprocess
import sys
import time

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from turns import idle, save

WANTED = ["react-hooks", "react-compiler-hooks", "vue", "vue-vapor", "svelte", "solid", "inferno"]
BENCH = pathlib.Path("bench").resolve()
KEYED = BENCH / "frameworks/keyed"
os.environ["CHROME"] = os.path.abspath("chrome-linux64/chrome")
os.environ["PATH"] = os.path.abspath("node/bin") + ":" + os.environ["PATH"]


def about(folder):
    return json.loads((folder / "package.json").read_text())["js-framework-benchmark"]


rust = sorted(folder.name for folder in KEYED.iterdir() if (folder / "package.json").exists() and about(folder).get("language") == "Rust")
entries = [name for name in WANTED + rust if 772 not in (about(KEYED / name).get("issues") or [])]
left_out = [name for name in WANTED + rust if name not in entries]

busy = idle()
server = subprocess.Popen(["npm", "start"], cwd=BENCH, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True)
time.sleep(8)
try:
    command = ["xvfb-run", "-a", "-s", "-screen 0 1920x1200x24", "npm", "run", "bench", "--", "--chromeBinary", str(pathlib.Path(__file__).resolve().parent / "chrome.sh"), "--benchmark", "0", "--framework", *[f"keyed/{name}" for name in entries]]
    if os.environ.get("TRY_OUT"):
        command += ["--count", "1"]
    with open("bench.log", "w") as log:
        subprocess.run(command, cwd=BENCH, stdout=log, stderr=log, check=True)
finally:
    os.killpg(server.pid, 15)

jobs = {}
for file in sorted((BENCH / "webdriver-ts/results").glob("*.json")):
    result = json.loads(file.read_text())
    if result.get("type") == "cpu" and "total" in result["values"]:
        jobs.setdefault(result["benchmark"], {})[result["framework"]] = result["values"]["total"]["values"]
for job, times in jobs.items():
    save(f"browser-frameworks-{job}", times, busy=busy, left_out=left_out, chrome="--no-sandbox, for every entry")
