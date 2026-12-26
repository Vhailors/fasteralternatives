#!/bin/bash
# fd 10.5.2, find from Ubuntu, and a tree the size of the one on fd's page. Run in an empty folder.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
[ -d fd ] || { mkdir fd && curl -fsSL https://github.com/sharkdp/fd/releases/download/v10.5.2/fd-v10.5.2-x86_64-unknown-linux-musl.tar.gz | tar xz -C fd --strip-components=1; }
[ -d tree ] || python3 "$here/make-tree.py" tree
