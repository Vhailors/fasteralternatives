---
title: Where is Rust still the fastest?
description: Rust leads 13 of 85 measured jobs by at least 5%, and 11 of them are about answering web requests. Its widest lead is 1.53× at sending JSON over HTTP.
published: 2026-12-24
updated: 2026-12-28
corrections:
  - date: 2026-12-28
    text: Read newer runs of HttpArena and LangArena. Rust now leads 13 jobs instead of 12, and 14 are too close to call instead of 15.
  - date: 2026-12-27
    text: Added the hardware specification for HttpArena’s 64-core machine.
answer: Rust leads 13 of the 85 jobs on this list by at least 5%, and 11 of those 13 are web server jobs. Its widest lead is at sending JSON over HTTP, where the Rust framework ntex answered 1.53 times as many requests as the next best entry.
sources:
  - label: HttpArena, the results we read
    url: https://github.com/http-arena/HttpArena/tree/3ac680ccf916007f59b6ac64cdb870aef9d76641/site/data/results
    date: 2026-12-26
  - label: LangArena, the run we read
    url: https://github.com/kostya/LangArena/blob/644f21748789036a9b8fd11322396fffa8b86d93/results/2026-12-26-kostya-ms7c37.js
    date: 2026-12-26
---

This site lists what is faster than the tools you use, and Rust gets a whole [section of its own](/languages), because “faster than Rust” is what people claim most. In 58 of 85 jobs something beats the best Rust entry. This page is about the rest.

## Web servers

HttpArena times web frameworks on a [Threadripper PRO 3995WX with 64 physical cores](https://github.com/http-arena/HttpArena/blob/3ac680ccf916007f59b6ac64cdb870aef9d76641/site/content/docs/hardware/_index.md#processor). In 11 of its 22 jobs the best Rust entry leads by 5% or more. That entry is ntex in nine of them and tako in the two about static files:

- [JSON over HTTP](/languages/jobs/json-over-http): 1.53 times as many requests as the next best
- [Compressed JSON](/languages/jobs/compressed-json): 1.23 times
- [JSON over TLS](/languages/jobs/json-over-tls): 1.22 times
- [JSON over HTTP/2, no TLS](/languages/jobs/json-over-http-2-no-tls): 1.21 times

The other seven leads are between 7% and 18%. A web server is a fair test of a whole ecosystem, because it needs a fast language, a good network layer and people who tune both for years.

It is not a clean sweep. In 6 jobs of the same results another framework beats every Rust entry, [HTTP/3 requests](/languages/jobs/http-3-requests) among them, and 5 are too close to call.

## Two jobs outside the web

In LangArena, which times small programs, Rust leads two jobs of 50: [decoding Base64](/languages/jobs/base64-decode), by 7%, and the [first half of a compression method called BWT](/languages/jobs/bwt-encode), by 6%.

That says less than it seems. LangArena is one person’s project, run on one machine, and its programs are short. Other languages win many of these jobs with a compiler that knows one trick more. The [JSON job C wins by 21 times](/languages/jobs/json-parse-to-a-tree) is really a match between two libraries.

## Too close to call

In 14 jobs Rust and the best other entry are less than 5% apart: [quicksort](/languages/jobs/quicksort), [the CRC-32 checksum](/languages/jobs/crc-32-checksum), [database queries](/languages/jobs/database-queries) and more. Pick by anything else you care about.

## What this does not tell you

Speed at one job is one reason to pick a language, and seldom the first. The list does not measure memory use, safety, how long a program takes to write or whether it still builds in five years. It measures how long one job took, once, on one machine, and links to the run.

All thirteen leads, and the fourteen that are level, are on [one page](/languages/rust-wins).
