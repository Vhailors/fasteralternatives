#!/bin/bash
# Node.js 24.21.0, the four tools and the files they read. Run in an empty folder.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
[ -d node ] || { mkdir node && curl -fsSL https://nodejs.org/dist/v24.21.0/node-v24.21.0-linux-x64.tar.xz | tar xJ -C node --strip-components=1; }
export PATH="$PWD/node/bin:$PATH"
[ -f package.json ] || npm init -y > /dev/null
npm install --silent --save-exact eslint@10.17.0 oxlint@1.99.0 prettier@3.10.3 oxfmt@0.84.0 three@0.188.0
rm -rf corpus && cp -r node_modules/three/src corpus
cp "$here"/{eslint.config.js,oxlint.json,format.json} .
