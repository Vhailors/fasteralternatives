"""Scans the source of Kubernetes. Both use all cores. Run after setup.sh, in the same folder."""
import json
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from turns import idle, once, save, turns

ARGUMENTS = ["dir", "kubernetes", "--no-banner", "--redact=100"]
commands = {"gitleaks": ["gitleaks/gitleaks", *ARGUMENTS], "gitleaks-blood": ["./port", *ARGUMENTS]}
found = {}
for name, command in commands.items():
    once(command + ["--report-path", "report.json"], ok=(0, 1))
    found[name] = sorted(json.dumps(finding, sort_keys=True) for finding in json.loads(pathlib.Path("report.json").read_text()))
if found["gitleaks"] != found["gitleaks-blood"]:
    raise SystemExit("The two did not find the same")
busy = idle()
files = sum(1 for path in pathlib.Path("kubernetes").rglob("*") if path.is_file() and not path.is_symlink())
save("gitleaks-blood", turns(commands, ok=(0, 1)), busy=busy, files=files, findings=len(found["gitleaks"]))  # 1: it found something
