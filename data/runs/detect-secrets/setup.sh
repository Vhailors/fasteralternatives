#!/bin/bash
# detect-secrets at commit 5e14193 on Python 3.12.3, bloody-secrets at commit 7f97ee4 built with Blood 0.0.19, and Django 5.1.
# Run in an empty folder, on Ubuntu 26.04.
set -euo pipefail
# fetch FOLDER REPOSITORY COMMIT: the source of a project at one commit
fetch() { [ -n "$(ls -A "$1" 2> /dev/null)" ] || { mkdir -p "$1" && curl -fsSL "https://codeload.github.com/$2/tar.gz/$3" | tar xz -C "$1" --strip-components=1 || { rm -rf "$1"; return 1; }; }; }
# blood VERSION: that version of the Blood compiler, in ~/.blood
blood() { [ -x ~/.blood/toolchains/v$1/blood ] || { curl -fsSL https://github.com/anomalyco/blood/raw/v$1/tools/install/install.sh | sh -s -- --version $1; }; }
sudo apt-get install -y -qq curl clang lld git > /dev/null
[ -d uv ] || { mkdir uv && curl -fsSL https://github.com/astral-sh/uv/releases/download/0.14.0/uv-x86_64-unknown-linux-gnu.tar.gz | tar xz -C uv --strip-components=1; }
fetch original Yelp/detect-secrets 5e141933554a0b74e7341841f318be21e895339c
[ -x env/bin/detect-secrets ] || { uv/uv venv -q -p 3.12.3 env && uv/uv pip install -q --python env/bin/python ./original; }
fetch source FuturixAI-and-Quantum-Works/bloody-secrets 7f97ee48fc3f02f6b6bda26f0f32fa763be6ad0a
blood 0.0.19
[ -x port ] || (cd source && ~/.blood/toolchains/v0.0.19/blood pkg fetch && ~/.blood/toolchains/v0.0.19/blood build --release detect_secrets.main -o ../port)
[ -d django ] || git clone -q --depth 1 --branch 5.1 https://github.com/django/django.git django
