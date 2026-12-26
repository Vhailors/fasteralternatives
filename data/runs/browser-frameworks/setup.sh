#!/bin/bash
# js-framework-benchmark at the commit of its release chrome158, with the pages that release carries ready built,
# Chrome 158.0.8127.107 and Node.js 24.21.0. Run in an empty folder, on Ubuntu 26.04.
set -euo pipefail
# fetch FOLDER REPOSITORY COMMIT: the source of a project at one commit
fetch() { [ -n "$(ls -A "$1" 2> /dev/null)" ] || { mkdir -p "$1" && curl -fsSL "https://codeload.github.com/$2/tar.gz/$3" | tar xz -C "$1" --strip-components=1 || { rm -rf "$1"; return 1; }; }; }
sudo apt-get install -y -qq curl unzip xz-utils xvfb libnss3 libatk-bridge2.0-0t64 libcups2t64 libgbm1 libasound2t64 libxkbcommon0 libxcomposite1 libxdamage1 libxfixes3 libatomic1 libxrandr2 libpango-1.0-0 libcairo2 fonts-liberation > /dev/null
[ -d node ] || { mkdir node && curl -fsSL https://nodejs.org/dist/v24.21.0/node-v24.21.0-linux-x64.tar.xz | tar xJ -C node --strip-components=1; }
export PATH="$PWD/node/bin:$PATH" PUPPETEER_SKIP_DOWNLOAD=1 PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1
[ -d chrome-linux64 ] || { curl -fsSL -o chrome.zip https://storage.googleapis.com/chrome-for-testing-public/158.0.8127.107/linux64/chrome-linux64.zip && unzip -q chrome.zip; }
fetch bench krausest/js-framework-benchmark e18468299ade0fee7724ca2bc807faf7a191084e
cd bench
if [ ! -f build.zip ]; then
  curl -fsSL -o build.zip https://github.com/krausest/js-framework-benchmark/releases/download/chrome158/build.zip
  echo "6373be6c83c66db5499264214dce4ea1a5c178850823dd74071b530e4804c618  build.zip" | sha256sum -c -
  unzip -q -o build.zip
fi
[ -d webdriver-ts/dist ] || { npm ci --silent --legacy-peer-deps && npm run --silent install-webdriver-ts && npm run --silent install-server; }
