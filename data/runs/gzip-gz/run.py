"""Unpacks 212 MB, on one thread each. Run after setup.sh, in the same folder."""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from turns import idle, once, save, turns

commands = {"gzip": ["gzip", "-dc", "silesia.tar.gz"], "gz": ["./gz", "-p", "1", "-dc", "silesia.tar.gz"]}
original = pathlib.Path("silesia.tar").read_bytes()
for name, command in commands.items():
    if once(command)[1] != original:
        raise SystemExit(f"{name} did not give the file back")
busy = idle()
save("gzip-gz", turns(commands, rounds=15), busy=busy, bytes=len(original), gzip=once(["gzip", "--version"])[1].decode().split("\n")[0])
