#!/bin/bash
# ripgrep 16.0.0, GNU grep from Ubuntu, and the Linux source tree that ripgrep's own page searches. Run in an empty folder.
set -euo pipefail
[ -d rg ] || { mkdir rg && curl -fsSL https://github.com/BurntSushi/ripgrep/releases/download/16.0.0/ripgrep-16.0.0-x86_64-unknown-linux-musl.tar.gz | tar xz -C rg --strip-components=1; }
# The archive of this commit is often refused, so git gets it, without its history.
if [ ! -f linux/Makefile ]; then
  rm -rf linux && git init -q linux
  git -C linux fetch -q --depth 1 https://github.com/BurntSushi/linux 84e57d292203a45c96dbcb2e6be9dd80961d981a
  git -C linux checkout -q FETCH_HEAD
  rm -rf linux/.git
fi
