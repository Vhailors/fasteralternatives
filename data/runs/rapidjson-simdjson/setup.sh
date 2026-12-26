#!/bin/bash
# simdjson at commit d809a72 with its own test, which brings RapidJSON. Run in an empty folder, in the image gcc:16.2.
set -euo pipefail
# fetch FOLDER REPOSITORY COMMIT: the source of a project at one commit
fetch() { [ -n "$(ls -A "$1" 2> /dev/null)" ] || { mkdir -p "$1" && curl -fsSL "https://codeload.github.com/$2/tar.gz/$3" | tar xz -C "$1" --strip-components=1 || { rm -rf "$1"; return 1; }; }; }
sudo apt-get install -y -qq curl git cmake make > /dev/null
fetch simdjson simdjson/simdjson d809a72c15b21f1bea31da08134e5c7f66abf836
cmake --fresh -S simdjson -B build -DCMAKE_CXX_COMPILER=/usr/local/bin/g++ -DCMAKE_C_COMPILER=/usr/local/bin/gcc -DCMAKE_BUILD_TYPE=Release -DSIMDJSON_DEVELOPER_MODE=ON -DSIMDJSON_STATIC_REFLECTION_MODE=ON > cmake.log
cmake --build build -j"$(nproc)" --target benchmark_parsing_twitter > build.log
