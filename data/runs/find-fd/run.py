"""The test on fd's page: find by name without a regular expression, fd with one and with nothing skipped.
Run after setup.sh, in the same folder."""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from turns import idle, once, save, turns

commands = {
    "GNU find": ["find", "tree", "-iname", "*[0-9].jpg"],
    "fd": ["fd/fd", "-u", r"[0-9]\.jpg$", "tree"],
}
found = {name: sorted(once(command)[1].splitlines()) for name, command in commands.items()}
if found["GNU find"] != found["fd"]:
    raise SystemExit("The two did not find the same files")
busy = idle()
save("find-fd", turns(commands), busy=busy, pictures=len(found["fd"]), find=once(["find", "--version"])[1].decode().split("\n")[0])
