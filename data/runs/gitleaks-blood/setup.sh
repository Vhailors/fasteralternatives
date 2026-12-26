#!/bin/bash
# gitleaks 8.30.1 as its makers publish it, the port at commit 5f44f1d built with Blood 0.0.19, and Kubernetes 1.32.0.
# Run in an empty folder, on Ubuntu 26.04.
set -euo pipefail
# fetch FOLDER REPOSITORY COMMIT: the source of a project at one commit
fetch() { [ -n "$(ls -A "$1" 2> /dev/null)" ] || { mkdir -p "$1" && curl -fsSL "https://codeload.github.com/$2/tar.gz/$3" | tar xz -C "$1" --strip-components=1 || { rm -rf "$1"; return 1; }; }; }
# blood VERSION: that version of the Blood compiler, in ~/.blood
blood() { [ -x ~/.blood/toolchains/v$1/blood ] || { curl -fsSL https://github.com/anomalyco/blood/raw/v$1/tools/install/install.sh | sh -s -- --version $1; }; }
sudo apt-get install -y -qq curl clang lld > /dev/null
[ -d gitleaks ] || { mkdir gitleaks && curl -fsSL https://github.com/gitleaks/gitleaks/releases/download/v8.30.1/gitleaks_8.30.1_linux_x64.tar.gz | tar xz -C gitleaks; }
fetch source Siemko/gitleaks-blood 5f44f1dea1e26999182e77935ce80d4ac3ac7ae9
blood 0.0.19
[ -x port ] || (cd source && ~/.blood/toolchains/v0.0.19/blood pkg fetch && ~/.blood/toolchains/v0.0.19/blood build --release gitleaks_cli.main -o ../port)
[ -d kubernetes ] || { mkdir kubernetes && curl -fsSL https://github.com/kubernetes/kubernetes/archive/refs/tags/v1.32.0.tar.gz | tar xz -C kubernetes --strip-components=1; }
