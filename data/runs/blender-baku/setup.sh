#!/bin/bash
# Blender 5.2.5 and Baku 0.7.5, on Ubuntu 26.04. Run in an empty folder.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
sudo apt-get install -y -qq curl xz-utils zstd openssl libx11-6 libxext6 libxi6 libxxf86vm1 libxfixes3 libxrender1 libxkbcommon0 libsm6 libice6 libgl1 libegl1 > /dev/null
[ -d blender ] || { mkdir blender && curl -fsSL https://download.blender.org/release/Blender5.2/blender-5.2.5-linux-x64.tar.xz | tar xJ -C blender --strip-components=1; }
[ -x ~/.local/bin/ba ] || curl -fsSL https://github.com/anomalyco/baku/releases/download/v0.7.5/install.sh | sh -s -- --version 0.7.5
[ -f a.blend ] || blender/blender -b --python "$here/make-scene.py" -- "$PWD/a.blend" > /dev/null
