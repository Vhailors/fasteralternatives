"""Times both sides in turn. Run after setup.sh, in the same folder."""
import os
import pathlib
import subprocess
import sys

here = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(here.parent))
from turns import count, idle, once, save

BA = [os.path.expanduser("~/.local/bin/ba"), "--session", "timing"]
CHANGE = 'const o=D.objects.get("Ball007"); o.location.z+=1; o.scale=[1.2,1.2,1.2];'
scene, copy = os.path.abspath("a.blend"), os.path.abspath("b.blend")

busy = idle()
times = {"Blender": [], "Baku": [], "Baku, opening the scene": []}
for _ in range(count(5)):
    subprocess.run(BA + ["session.shutdown"], capture_output=True)
    once(BA + ["session.ping"])
    times["Baku, opening the scene"].append(once(BA + ["session.open", "--path", scene])[0])
for turn in range(2 + count(20)):
    blender = once(["blender/blender", "-b", scene, "--python", str(here / "edit.py")])[0]
    baku = once(BA + ["script.run", "--code", CHANGE])[0] + once(BA + ["session.save", "--path", copy])[0]
    if turn >= 2:
        times["Blender"].append(blender)
        times["Baku"].append(baku)
subprocess.run(BA + ["session.shutdown"], capture_output=True)
save("blender-baku", times, busy=busy)
