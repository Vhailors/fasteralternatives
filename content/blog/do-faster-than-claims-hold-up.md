---
title: Do “faster than” claims hold up?
description: We timed 13 makers’ claims again ourselves. Six leads came out as claimed, one larger, five much smaller, and one tool did not lead at all.
published: 2026-12-26
answer: Mostly yes, but not always by as much. We timed 13 makers’ claims again on one kind of machine, and 12 of the 13 tools still led. Six leads came out within a quarter of the claim, one was larger, five were clearly smaller, and one tool was no faster than the tool it replaces.
sources:
  - label: Rules and our own runs, with every number and script
    url: /rules
    date: 2026-12-25
  - label: fd, the maker’s benchmark
    url: https://github.com/sharkdp/fd/blob/5c8c8050820e7d52294023dacbf1b93b8be119ca/README.md?plain=1#L367-L377
    date: 2026-12-24
  - label: bit, the maker’s benchmark
    url: https://github.com/maria-rcks/bit/blob/d4840f3495abba17a02c4f999af172fb56c7a41d/README.md?plain=1#L14
    date: 2026-12-23
---

A maker who writes “ten times faster” chose the job, the machine and the day. That does not make the number wrong. It makes it a number to repeat, so we repeated 13 of them.

All 13 ran on 25 December 2026, on rented virtual computers with 8 cores that did nothing else. We kept to the maker’s kind of job, pinned every version, and let the two tools take turns in every run but one.

## What came out

The first number is the lead the maker’s own times give, the second is ours.

About as claimed, within a quarter:

- [bloody-secrets against detect-secrets](/runs/detect-secrets): 2,232 times, then 2,259
- [gitleaks-blood against gitleaks](/runs/gitleaks-blood): 29.5 times, then 30.8
- [fleam against SVGO](/runs/svgo-fleam): 16.0 times, then 17.8
- [ripgrep against grep](/runs/grep-ripgrep): 10.7 times, then 11.7
- [zstd against zlib](/runs/zlib-zstd): 4.9 times, then 4.7
- [bpip against uv](/runs/uv-bpip): 2.2 times, then 2.0

Larger than claimed:

- [simdjson against RapidJSON](/runs/rapidjson-simdjson): 6.0 times, then 7.8

Clearly smaller, but still ahead:

- [XXH3 against MD5](/runs/md5-xxh3): 99 times, then 56
- [fd against find](/runs/find-fd): 13.1 times, then 2.3
- [rjq against jq](/runs/jq-rjq): 7.8 times, then 5.3
- [DuckDB against Polars](/runs/polars-duckdb): 3.7 times, then 2.4
- [gz against gzip](/runs/gzip-gz): 2.2 times, then 1.4

No lead:

- [bit against git](/runs/git-bit): 2.2 times, then slightly slower

Seven of the 13 are young rewrites of older tools, five in Blood and two, rjq and gz, in Rattle. [madewithrattle.com](https://madewithrattle.com) lists more programs made with Rattle.

## A smaller lead is not a false claim

fd shows why. Its maker searched a home folder of about 4 million files. We made 4 million empty files with a script, so that anyone can build the same tree. Another tree and another machine gave another answer: 3.6 seconds against 8.1 for find, instead of 0.9 against 11.2.

Both are true. If you plan around the larger one, you may be disappointed.

## The one that did not lead

bit is an early build that wants to replace git. Its maker timed the status of a clean folder at 32 ms, against 71 ms for git. In our run git needed 70 ms and bit 73, the middle of 50 runs each. We could not repeat the lead, so the pair left our list. The run stays public, and a newer build that leads can come back.

## What to do with a speed claim

- **Look for the job.** A lead at one job says little about the next one.
- **Look at who held the stopwatch.** Makers mostly got it right here, but six of the 13 leads shrank by more than a quarter.
- **Run it on your own files.** The scripts of all our runs are public, and most need only a container.

One caution about our own numbers: they come from one kind of computer. If you get something else, [send it in](/add). A number that turns out to be wrong is corrected or taken out.
