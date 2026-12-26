#!/bin/bash
# fleam 0.1.0, SVGO at commit 8b555c5 on Node.js 26.15.1, and the test files of fleam, without those it takes live or from a GNOME desktop. Run in an empty folder.
set -euo pipefail
# fetch FOLDER REPOSITORY COMMIT: the source of a project at one commit
fetch() { [ -n "$(ls -A "$1" 2> /dev/null)" ] || { mkdir -p "$1" && curl -fsSL "https://codeload.github.com/$2/tar.gz/$3" | tar xz -C "$1" --strip-components=1 || { rm -rf "$1"; return 1; }; }; }
sudo apt-get install -y -qq curl xz-utils libatomic1 > /dev/null
[ -d node ] || { mkdir node && curl -fsSL https://nodejs.org/dist/v26.15.1/node-v26.15.1-linux-x64.tar.xz | tar xJ -C node --strip-components=1; }
export PATH="$PWD/node/bin:$PATH"
fetch source regueiroangel/fleam 4f9f3934e5c5cfdafb8add768856b4294eab84e7
[ -d bin ] || { mkdir bin && curl -fsSL https://github.com/regueiroangel/fleam/releases/download/v0.1.0/fleam-linux-x86_64.tar.gz | tar xz -C bin; }
fetch svgo svg/svgo 8b555c50e2e53be34d99afa1db61c6be5d9d1311
[ -d svgo/node_modules ] || npm install --prefix svgo --omit=dev --ignore-scripts --silent
# The set takes a few pictures live from Wikimedia, which nobody could repeat. A folder that is not empty leaves them out.
mkdir -p source/corpus/raw/wm && touch source/corpus/raw/wm/left-out
[ -d source/corpus/svg ] || source/corpus/fetch.sh
ls source/corpus/svg | wc -l
