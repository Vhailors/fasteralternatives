#!/bin/bash
# git 2.98.0 from source, bit at commit d4840f3 built with Blood 0.0.20, and one large repository. Run in an empty folder, on Ubuntu 26.04.
set -euo pipefail
# fetch FOLDER REPOSITORY COMMIT: the source of a project at one commit
fetch() { [ -n "$(ls -A "$1" 2> /dev/null)" ] || { mkdir -p "$1" && curl -fsSL "https://codeload.github.com/$2/tar.gz/$3" | tar xz -C "$1" --strip-components=1 || { rm -rf "$1"; return 1; }; }; }
# blood VERSION: that version of the Blood compiler, in ~/.blood
blood() { [ -x ~/.blood/toolchains/v$1/blood ] || { curl -fsSL https://github.com/anomalyco/blood/raw/v$1/tools/install/install.sh | sh -s -- --version $1; }; }
sudo apt-get install -y -qq curl xz-utils make gcc cargo clang lld musl-dev zlib1g-dev libssl-dev libcurl4-openssl-dev libexpat1-dev libpcre2-dev gettext > /dev/null
fetch source maria-rcks/bit d4840f3495abba17a02c4f999af172fb56c7a41d
if [ ! -x git/bin/git ]; then
  curl -fsSL https://mirrors.edge.kernel.org/pub/software/scm/git/git-2.98.0.tar.xz | tar xJ
  for goal in all install; do make -C git-2.98.0 -j"$(nproc)" prefix="$PWD/git" NO_TCLTK=1 USE_LIBPCRE2=1 CFLAGS="-O3 -march=x86-64-v3" $goal > /dev/null 2>&1; done
fi
blood 0.0.20
[ -x bit ] || PATH="$HOME/.blood/toolchains/v0.0.20:$PATH" source/build.sh "$PWD/bit"
if [ ! -d files ]; then
  git/bin/git init -q files
  git/bin/git -C files fetch -q --depth 1 https://github.com/pingdotgg/t3code 4b537877100a96c40f85176ce66e8be59a4631dd
  git/bin/git -C files checkout -q FETCH_HEAD
fi
