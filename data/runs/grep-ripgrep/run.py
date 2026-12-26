"""The second test on ripgrep's page: both read every C file and header, and print the lines with their numbers.
Run after setup.sh, in the same folder. The tree is not compiled first, so a few generated headers are missing."""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from turns import idle, once, save, turns

WORD = "[A-Z]+_SUSPEND"
commands = {
    "GNU grep": ["grep", "-E", "-r", "-n", "--include=*.c", "--include=*.h", "-w", WORD, "linux"],
    "ripgrep": ["rg/rg", "-uuu", "-tc", "-n", "-w", WORD, "linux"],
}
lines = {name: sorted(once(command)[1].splitlines()) for name, command in commands.items()}
if lines["GNU grep"] != lines["ripgrep"]:
    raise SystemExit("The two did not find the same lines")
busy = idle()
save("grep-ripgrep", turns(commands, rounds=20, warm=3), busy=busy, lines=len(lines["ripgrep"]), grep=once(["grep", "--version"])[1].decode().split("\n")[0])
