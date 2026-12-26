#!/bin/bash
# gz 0.3.0 as its maker publishes it, GNU gzip from Ubuntu, and the Silesia files in one. Run in an empty folder.
set -euo pipefail
sudo apt-get install -y -qq curl unzip gzip > /dev/null
[ -x gz ] || { curl -fsSL -o gz https://github.com/babang1da/rattle-gz/releases/download/v0.3.0/gz-linux-x86_64 && chmod +x gz; }
if [ ! -f silesia.tar.gz ]; then
  curl -fsSL -o silesia.zip http://sun.aei.polsl.pl/~sdeor/corpus/silesia.zip
  echo "0626e25f45c0ffb5dc801f13b7c82a3b75743ba07e3a71835a41e3d9f63c77af  silesia.zip" | sha256sum -c -
  unzip -q silesia.zip -d silesia
  tar --sort=name --mtime=@0 --owner=0 --group=0 --numeric-owner -cf silesia.tar -C silesia .
  gzip -6 -n -k silesia.tar
fi
