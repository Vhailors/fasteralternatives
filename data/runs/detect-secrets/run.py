"""Scans Django with one worker and without asking any service. Run after setup.sh, in the same folder."""
import json
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from turns import idle, once, save, turns

ARGUMENTS = ["-c", "1", "scan", "-n"]
commands = {"detect-secrets": ["../env/bin/detect-secrets", *ARGUMENTS], "bloody-secrets": ["../port", *ARGUMENTS]}
found = {name: json.loads(once(command, cwd="django")[1])["results"] for name, command in commands.items()}
if found["detect-secrets"] != found["bloody-secrets"]:
    raise SystemExit("The two did not find the same")
busy = idle()
save("detect-secrets", turns(commands, rounds=5, warm=1, cwd="django"), busy=busy, files_with_findings=len(found["detect-secrets"]))
