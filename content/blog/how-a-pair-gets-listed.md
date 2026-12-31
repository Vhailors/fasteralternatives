---
title: How does a pair of tools get on this list?
description: One job, one dated run on one machine, both versions, a link and a lead of at least 5%. What each rule is for, and how one of them caught our own mistake.
published: 2026-12-24
updated: 2026-12-30
corrections:
  - date: 2026-12-28
    text: We said the find and fd row lacked versions and a machine. Our 25 December run records both.
  - date: 2026-12-30
    text: The old count included a withdrawn pair and missed newer claims. We now count only claims on the list that day.
answer: A pair gets listed when both tools did the same job in the same dated run, on one machine, with a public link, and the faster one led by at least 5%. The row also has to say where the faster tool does not win.
sources:
  - label: db-benchmark, the file with every timed run
    url: https://github.com/duckdblabs/db-benchmark/blob/8bcbaa3bd952a14a236b2fe42dc3c3aea486c6fd/time.csv
    date: 2026-12-24
  - label: Rules and sources
    url: /rules
    date: 2026-12-24
---

Most claims about speed leave something out. “Ten times faster” at what, on which computer, compared with which version? The rules of this list exist to fill those gaps, and a row that cannot fill them stays off it.

## One job, one run

A row names one job, such as “Link Chromium 145”. Both numbers come from the same run, on the same machine. That sounds obvious, and we still got it wrong.

Our first draft said that Polars answered ten questions about 100 million rows 19.6 times as fast as pandas. The number for pandas was from February 2025. The number for Polars was from November 2026, with a version that did not exist when pandas ran. Each number was right. Together they said nothing.

In the run they share, of 10 February 2025, pandas needed 152 seconds and Polars 22.4. The honest lead is [6.8 times](/faster-than/pandas), and that is what the list says.

## Versions, a machine and a date

Tools change. A number without a version cannot be repeated, and a number without a date gets old without telling anyone. When a source does not name them, we do not guess: the row reads “not stated”, and you can weigh it accordingly. For [find and fd](/faster-than/find), our [25 December 2026 run](/runs/find-fd) records find 4.10.0 and fd 10.5.2 on a rented virtual computer with eight Intel Xeon cores.

## At least 5%

Run the same program twice and you get two different times. A lead of 2% can be noise. So a pair needs 5%, and anything closer is too close to call. In the [comparison with Rust](/languages) the same rule decides who gets a win, for Rust as well.

## Who held the stopwatch

Every row says who timed it: an independent run, the maker of the faster tool, or this site. A maker’s number is not a wrong number, but they chose the job. “Its own maker” means we have not repeated the test.

By 30 December 2026, we had repeated 12 of the 22 makers’ claims then on the list. All 12 tools still led, some by much less than claimed. We also tested bit against git, but bit [lost its place](/runs/git-bit) and does not count towards the 22. If you repeat one yourself, send it in.

## Where it does not win

Each row ends with a limit: a job where the lead shrinks, a second tool that is faster still, or something you give up. If we cannot find one, we have not looked long enough.

## Getting a pair on the list, or off it

[Send a link to the run](/add), and a pair that fits the rules gets listed. If you think a row is wrong, open its page and choose “Dispute this row”. A number that turns out to be wrong is corrected or taken out.
