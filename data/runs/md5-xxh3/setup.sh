#!/bin/bash
# XXH3 from xxHash at commit c1662de and MD5 from Ubuntu's OpenSSL. Run in an empty folder, on Ubuntu 26.04.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
# fetch FOLDER REPOSITORY COMMIT: the source of a project at one commit
fetch() { [ -n "$(ls -A "$1" 2> /dev/null)" ] || { mkdir -p "$1" && curl -fsSL "https://codeload.github.com/$2/tar.gz/$3" | tar xz -C "$1" --strip-components=1 || { rm -rf "$1"; return 1; }; }; }
sudo apt-get install -y -qq curl clang libssl-dev > /dev/null
fetch xxhash Cyan4973/xxHash c1662dea71f54061666d806767b5a7556fbfa20b
clang -O3 -mavx2 -Ixxhash "$here/hash.c" -o hash -lcrypto
