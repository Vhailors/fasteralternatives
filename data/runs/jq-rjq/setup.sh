#!/bin/bash
# jq 1.8.1 and rjq 0.3.0, both as their makers publish them, and the file rjq's own test makes. Run in an empty folder.
set -euo pipefail
# fetch FOLDER REPOSITORY COMMIT: the source of a project at one commit
fetch() { [ -n "$(ls -A "$1" 2> /dev/null)" ] || { mkdir -p "$1" && curl -fsSL "https://codeload.github.com/$2/tar.gz/$3" | tar xz -C "$1" --strip-components=1 || { rm -rf "$1"; return 1; }; }; }
[ -x jq ] || { curl -fsSL -o jq https://github.com/jqlang/jq/releases/download/jq-1.8.1/jq-linux-amd64 && chmod +x jq; }
[ -d rjq ] || { mkdir rjq && curl -fsSL https://github.com/AnshulDesai/rjq/releases/download/v0.3.0/rjq-v0.3.0-x86_64-unknown-linux-rattle.tar.gz | tar xz -C rjq; }
fetch source AnshulDesai/rjq a248455f8abeb69638139f10387354e9dd29180a
[ -f data/big.json ] || PATH="$PWD:$PATH" BENCH_DIR=data python3 source/tools/bench.py "$(find "$PWD/rjq" -name rjq -type f)" --runs 1 --only "pretty print"
