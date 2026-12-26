"""Installs the same 29 locked packages from a filled cache, each time into a new environment. Run after setup.sh, in the same folder."""
import shutil
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from turns import count, idle, once, save

LOCK, PYTHON = "source/bench/trio.lock.txt", "env/bin/python"
new = ["uv/uv", "venv", "-q", "--no-seed", "--clear", "-p", "/usr/bin/python3", "env"]
commands = {
    "uv": ["uv/uv", "pip", "install", "-q", "--cache-dir", "cache/uv", "--python", PYTHON, "-r", LOCK],
    "bpip": ["./bpip", "--python", PYTHON, "--cache-dir", "cache/bpip", "install", "-q", "--no-compile", "-r", LOCK],
}
# The cache and the environment sit on one disk, so uv can use hard links, its fastest way.
busy = idle()
times, installed = {name: [] for name in commands}, {}
for turn in range(3 + count(20)):
    for name, command in commands.items():
        shutil.rmtree("env", ignore_errors=True)
        spent, _ = once(command, prepare=new)
        installed[name] = sorted(path.name for path in pathlib.Path("env").rglob("*.dist-info"))
        if turn >= 3:
            times[name].append(spent)
if installed["uv"] != installed["bpip"]:
    raise SystemExit("The two did not install the same packages")
save("uv-bpip", times, busy=busy, packages=len(installed["uv"]))
