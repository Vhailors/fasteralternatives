#!/bin/bash
# lzbench 2.4, which holds both libraries, and the Silesia files in one. Run in an empty folder, on Ubuntu 26.04.
set -euo pipefail
# fetch FOLDER REPOSITORY COMMIT: the source of a project at one commit
fetch() { [ -n "$(ls -A "$1" 2> /dev/null)" ] || { mkdir -p "$1" && curl -fsSL "https://codeload.github.com/$2/tar.gz/$3" | tar xz -C "$1" --strip-components=1 || { rm -rf "$1"; return 1; }; }; }
sudo apt-get install -y -qq curl unzip make gcc g++ > /dev/null
fetch lzbench inikep/lzbench v2.4
[ -x lzbench/lzbench ] || make -C lzbench -j"$(nproc)" > /dev/null 2>&1
if [ ! -f silesia.tar ]; then
  curl -fsSL -o silesia.zip http://sun.aei.polsl.pl/~sdeor/corpus/silesia.zip
  echo "0626e25f45c0ffb5dc801f13b7c82a3b75743ba07e3a71835a41e3d9f63c77af  silesia.zip" | sha256sum -c -
  unzip -q silesia.zip -d silesia
  tar --sort=name --mtime=@0 --owner=0 --group=0 --numeric-owner -cf silesia.tar -C silesia .
fi
