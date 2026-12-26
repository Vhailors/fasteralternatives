#!/bin/bash
# Chrome for every framework alike. Its own sandbox needs rights that a plain container does not give, so it is off,
# and Chrome can reach nothing but the benchmark's own server on this computer.
exec "$CHROME" --no-sandbox --host-resolver-rules="MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1" "$@"
