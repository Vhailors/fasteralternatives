"""Prints a JSON file of 35 MB again, with every value on its own line. Run after setup.sh, in the same folder."""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from turns import idle, once, save, turns

rjq = str(next(path for path in pathlib.Path("rjq").rglob("rjq") if path.is_file()))
commands = {"jq": ["./jq", ".", "data/big.json"], "rjq": [rjq, ".", "data/big.json"]}
if once(commands["jq"])[1] != once(commands["rjq"])[1]:
    raise SystemExit("The two did not print the same")
busy = idle()
save("jq-rjq", turns(commands), busy=busy, bytes=pathlib.Path("data/big.json").stat().st_size)
