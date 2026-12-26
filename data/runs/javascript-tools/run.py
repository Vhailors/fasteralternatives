"""Times four tools in turn on the folder "corpus". Run after setup.sh, in the same folder."""
import os
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from turns import idle, save, turns

BIN = "node_modules/.bin/"
FILES = "corpus/**/*.js"
os.environ["PATH"] = os.path.abspath("node/bin") + ":" + os.environ["PATH"]

busy = idle()
times = turns(
    {
        "ESLint": [BIN + "eslint", "corpus"],
        "Oxlint": [BIN + "oxlint", "-c", "oxlint.json", "corpus"],
        "Prettier": [BIN + "prettier", "--config", "format.json", "--check", "--log-level", "silent", FILES],
        "Oxfmt": [BIN + "oxfmt", "-c", "format.json", "--check", FILES],
    },
    rounds=10,
    ok=(0, 1),  # 1: the tool found something to report
)
save("javascript-tools", times, busy=busy, files=sum(1 for _ in pathlib.Path("corpus").rglob("*.js")))
