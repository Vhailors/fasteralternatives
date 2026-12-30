---
title: Where is Rust still the fastest?
description: Rust leads 2 of 51 jobs by at least 5%. See the Base64 and BWT timings, six close finishes and why we withdrew the web server comparisons.
published: 2026-12-24
updated: 2026-12-30
corrections:
  - date: 2026-12-30
    text: We withdrew 22 HttpArena jobs, ten Benchmarks Game jobs and two related-post jobs because we could not verify a shared run. This retracts the web server leads and replaces the earlier counts below.
  - date: 2026-12-28
    text: Read newer runs of HttpArena and LangArena. Rust now leads 13 jobs instead of 12, and 14 are too close to call instead of 15.
  - date: 2026-12-27
    text: Added the hardware specification for HttpArena’s 64-core machine.
answer: Rust leads 2 of the 51 jobs on this list by at least 5%. It decoded Base64 in 111 ms against C’s 119 ms and encoded a Burrows-Wheeler transform in 420 ms against Goose’s 444 ms.
sources:
  - label: LangArena, the run we read
    url: https://github.com/kostya/LangArena/blob/644f21748789036a9b8fd11322396fffa8b86d93/results/2026-12-26-kostya-ms7c37.js
    date: 2026-12-26
  - label: speed-comparison, the series calculation
    url: https://github.com/niklas-heer/speed-comparison/tree/825e87ad49a24031e7cffa7306c86bd9f729bcd3/docs/history/2026-12-21T045227
    date: 2026-12-21
  - label: Why we withdrew comparisons
    url: /rules#withdrawn
    date: 2026-12-30
---

In 43 jobs another entry beats the best Rust entry by at least 5%. The other six finishes are [too close to call](/languages/rust-wins). Each job counts once, even when several languages beat Rust.

## Where Rust leads

Both wins come from the same LangArena run. In [Base64 decoding](/languages/jobs/base64-decode), Rust processed the input about 7% faster than C. That tells you how quickly those programs converted text back to bytes. It tells you nothing about the time to send the text over a network.

The second win was [BWT encoding](/languages/jobs/bwt-encode), where Rust led Goose by about 6%. The transform rearranges the input so that similar characters tend to sit together. A compressor still has to encode that output. If you need to compress a file, compare the final sizes as well as the time for the whole operation.

## Too close to call

The reverse operation, [BWT decoding](/languages/jobs/bwt-decode), fell inside the 5% margin. So did [quicksort](/languages/jobs/quicksort), where C took 1,141 ms and Rust took 1,154 ms. For a sorting job, check whether you need equal keys to stay in their original order before choosing an implementation.

## Why the web server results are gone

We previously counted 11 web server wins for Rust. [HttpArena](https://github.com/http-arena/HttpArena/tree/3ac680ccf916007f59b6ac64cdb870aef9d76641/site/data/results) saves results by framework. Finding two rates in the same repository snapshot does not show that the servers ran in the same test. We withdrew those comparisons, including the claim about JSON over HTTP.

The [rules](/rules#withdrawn) explain the other withdrawals. You can check the remaining results against their sources in the [language directory](/languages).
