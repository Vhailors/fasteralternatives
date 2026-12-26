"""Makes 750,000 folders with 4 million files, 546 of them pictures whose name ends in a digit and .jpg.
The files are links to a few empty ones, so that they fit on a small disk. Neither tool opens them."""
import os
import random
import sys

FOLDERS, FILES, PICTURES = 750_000, 4_000_000, 546
random.seed(1)
root = sys.argv[1]
os.makedirs(root)
folders = [root]
while len(folders) < FOLDERS:
    parent = folders[random.randrange(max(0, len(folders) - 40_000), len(folders))]
    folder = f"{parent}/{random.choice(['src', 'lib', 'node', 'test', '.cache', 'data'])}{len(folders)}"
    if len(folder) < 3000:
        os.mkdir(folder)
        folders.append(folder)
pictures = set(random.sample(range(FILES), PICTURES))
source = ""
for number in range(FILES):
    if number % 50_000 == 0:
        source = f"{root}/empty{number}"
        open(source, "w").close()
        continue
    ending = ".jpg" if number in pictures else random.choice([".js", ".py", ".json", ".txt", "_thumb.jpg", ".map", ".png"])
    os.link(source, f"{folders[number % FOLDERS]}/f{number}{ending}")
