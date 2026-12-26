"""The status of a clean working tree. Run after setup.sh, in the same folder."""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from turns import idle, once, save, turns

commands = {"git": ["git/bin/git", "-C", "files", "status"], "bit": ["./bit", "-C", "files", "status"]}
answers = {name: once(command)[1] for name, command in commands.items()}
if answers["git"] != answers["bit"]:
    raise SystemExit("The two did not print the same status")
busy = idle()
files = len(once(["git/bin/git", "-C", "files", "ls-files"])[1].splitlines())
save("git-bit", turns(commands, rounds=50, warm=5), busy=busy, files=files)
