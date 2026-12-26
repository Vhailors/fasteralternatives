#!/bin/bash
# Polars 2.1.0, DuckDB 2.0.0, and the test and data maker of db-benchmark at commit 8bcbaa3. Needs about 40 GB of memory
# and 15 GB of disk. Run in an empty folder, on Ubuntu 26.04. ROWS=1e7 makes a smaller file.
set -euo pipefail
sudo apt-get install -y -qq curl python3 python3-venv r-base-core r-cran-data.table > /dev/null
[ -d bench ] || { mkdir bench && curl -fsSL https://codeload.github.com/duckdblabs/db-benchmark/tar.gz/8bcbaa3bd952a14a236b2fe42dc3c3aea486c6fd | tar xz -C bench --strip-components=1; }
[ -d env ] || { python3 -m venv env && env/bin/pip install -q polars==2.1.0 duckdb==2.0.0 psutil numpy; }
mkdir -p bench/data && cd bench/data
[ -f "G1_${ROWS:-1e8}_1e2_0_0.csv" ] || Rscript ../_data/groupby-datagen.R "${ROWS:-1e8}" 1e2 0 0
