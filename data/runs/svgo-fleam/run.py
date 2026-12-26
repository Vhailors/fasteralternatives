"""Shrinks the same folder with both, on one thread. Run after setup.sh, in the same folder."""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from turns import idle, save, turns

SVG = "source/corpus/svg"
fleam = str(next(path for path in pathlib.Path("bin").rglob("fleam") if path.is_file()))

busy = idle()
times = turns(
    {
        "SVGO": ["node/bin/node", "svgo/bin/svgo.js", "-q", "-f", SVG, "-o", "out/svgo"],
        "fleam": [fleam, "-q", "-f", SVG, "-o", "out/fleam", "--threads", "1"],
    },
    rounds=5,
    warm=1,
)
size = {name: sum(path.stat().st_size for path in pathlib.Path(folder).glob("*.svg")) for name, folder in {"before": SVG, "SVGO": "out/svgo", "fleam": "out/fleam"}.items()}
save("svgo-fleam", times, busy=busy, files=len(list(pathlib.Path(SVG).glob("*.svg"))), bytes=size)
