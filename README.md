# Faster Alternatives

A software benchmark directory for developers. Compare two tools on one job, in one run on the same machine. Each pair shows both times, who timed them and a link to the run. The site is [fasteralternatives.com](https://fasteralternatives.com).

## Add a pair or dispute one

Open an entry with one of the [issue forms](https://github.com/Vhailors/fasteralternatives/issues/new/choose), or use the buttons on the site, which fill them in. A pair needs one job, both numbers from the same run, both versions, the machine, the date, a public link and a lead of at least 5%.

You can also change [`data/list.json`](data/list.json) in a pull request. `pnpm check-list` tells you what is missing. We bring a good one over by hand and name you in the commit, so it closes without a merge.

## Run it

```sh
pnpm install
pnpm dev         # http://localhost:3131
pnpm check-list  # is every entry complete?
pnpm import-jobs # read the sources of the languages section again
pnpm gate        # every check
```

[AGENTS.md](AGENTS.md) explains the data and the rules.

## Licence

The code is under the [MIT licence](LICENSE), the scripts in `data/runs` included. The list and our own timings, which are the other files in `data`, are under [CC BY 4.0](data/LICENSE): reuse them and link to [fasteralternatives.com](https://fasteralternatives.com). The articles, the pictures and the name are not covered.

## Where things come from

The numbers belong to the sources each row links to, under their terms. The fonts are Archivo Black and Archivo Narrow, under the [Open Font License](src/fonts/OFL-Archivo.txt). The hare, the heart and the maracas were drawn by a machine. Not affiliated with any tool listed.
