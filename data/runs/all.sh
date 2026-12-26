#!/bin/bash
# Every pair in a clean Ubuntu 26.04, one after the other. Needs Docker, about 45 GB of disk and a computer nobody uses.
#   data/runs/all.sh setup WORK [pair...]   downloads and builds; may run while the computer is in use
#   data/runs/all.sh run WORK [pair...]     times; leave the computer alone, plugged in
# The times land in WORK/results. The containers are plain ones: Docker's own profiles, no added rights.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
step=$1 work=$2
shift 2
mkdir -p "$work/results"
work=$(cd "$work" && pwd)
if [ $# -eq 0 ]; then
  set -- "$here"/*/
  set -- "${@%/}"
  set -- "${@##*/}"
fi
# image NAME BASE: a clean system with one ordinary user. curl tries again when a server is busy.
image() {
  docker build -q -t "$1" --build-arg BASE="$2" - > /dev/null <<'IMAGE'
ARG BASE
FROM $BASE
ENV DEBIAN_FRONTEND=noninteractive LANG=C.UTF-8
RUN apt-get update -qq && apt-get install -y -qq sudo ca-certificates curl git python3 xz-utils zstd unzip > /dev/null
RUN userdel -r ubuntu 2> /dev/null; useradd -m -u 1000 timer && echo 'timer ALL=(ALL) NOPASSWD: ALL' > /etc/sudoers.d/timer
RUN printf 'retry = 8\nretry-all-errors\n' > /home/timer/.curlrc
USER timer
IMAGE
}
image pair-timing ubuntu:26.04
failed=""
for pair in "$@"; do
  mkdir -p "$work/$pair"
  # Setup and run share one container, so that what setup.sh installs from Ubuntu is still there.
  name=pair-timing-$pair from=pair-timing
  # simdjson's test needs GCC 16.2 and Ubuntu 26.04 has an earlier one, so this pair runs in the image GCC itself comes in.
  if [ "$pair" = rapidjson-simdjson ]; then from="pair-timing-gcc"; image "$from" gcc:16.2; fi
  if [ "$step" = setup ]; then
    docker rm -f "$name" > /dev/null 2>&1 || true
    docker run -d --name "$name" --init --user "$(id -u)" --shm-size 2g \
      ${LIMITS:-} -e RESULTS=/work/results -v "$here:/runs:ro" -v "$work:/work" -w "/work/$pair" "$from" sleep infinity > /dev/null
    docker exec ${ROWS:+-e ROWS=$ROWS} "$name" bash -c "sudo apt-get update -qq && /runs/$pair/setup.sh" > "$work/$pair.setup.log" 2>&1 && echo "$pair: ready" || { echo "$pair: setup failed"; failed+=" $pair"; }
  else
    docker start "$name" > /dev/null
    docker exec ${TRY_OUT:+-e TRY_OUT=1} ${ROWS:+-e ROWS=$ROWS} "$name" python3 "/runs/$pair/run.py" 2>&1 | tee "$work/$pair.run.log" || failed+=" $pair"
    docker stop -t 1 "$name" > /dev/null
  fi
done
[ -z "$failed" ] || { echo "Failed:$failed" >&2; exit 1; }
