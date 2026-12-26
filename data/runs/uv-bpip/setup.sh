#!/bin/bash
# uv 0.14.0, bpip at commit 2c30c4b built with Blood 0.0.19, and Python 3.14. Run in an empty folder, on Ubuntu 26.04.
set -euo pipefail
# fetch FOLDER REPOSITORY COMMIT: the source of a project at one commit
fetch() { [ -n "$(ls -A "$1" 2> /dev/null)" ] || { mkdir -p "$1" && curl -fsSL "https://codeload.github.com/$2/tar.gz/$3" | tar xz -C "$1" --strip-components=1 || { rm -rf "$1"; return 1; }; }; }
# blood VERSION: that version of the Blood compiler, in ~/.blood
blood() { [ -x ~/.blood/toolchains/v$1/blood ] || { curl -fsSL https://github.com/anomalyco/blood/raw/v$1/tools/install/install.sh | sh -s -- --version $1; }; }
sudo apt-get install -y -qq curl clang lld libcurl4-openssl-dev python3 python3-venv > /dev/null
[ -d uv ] || { mkdir uv && curl -fsSL https://github.com/astral-sh/uv/releases/download/0.14.0/uv-x86_64-unknown-linux-gnu.tar.gz | tar xz -C uv --strip-components=1; }
fetch source tryalan-ai/bpip 2c30c4bdbd46b87ab9ab783a5b34944530ccbc42
blood 0.0.19
[ -x bpip ] || (cd source && ~/.blood/toolchains/v0.0.19/blood pkg fetch && ~/.blood/toolchains/v0.0.19/blood build bpip.main -o ../bpip)
