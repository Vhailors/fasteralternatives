# Faster Alternatives: Open AEO questions

Use US English for this sample. US is a test market, not a claim about where readers live. These are proposed searches based on the jobs in `data/list.json`, not quotes from customers. The directory is free (`src/app/page.tsx`). A decision here means choosing a tool or a source of timings.

The comparison sites in `brand.json` are other places to look up [language timings](https://benchmarksgame-team.pages.debian.net/benchmarksgame/), [compiler results](https://programming-language-benchmarks.vercel.app/) or [web framework results](https://www.techempower.com/benchmarks/). They are candidates, not measured recommendations. A generic use of “faster alternatives” alone does not establish a brand mention. Check the context before counting it.

## Discovery

Keep the ten rows marked `yes` fixed across rounds. For blind review, send only their prompt text in order. Collect three independent samples per marked question per engine during the answer run.

| id | prompt | type | words | money |
|---|---|---|---|---|
| p01 | What's the best software benchmark directory for comparing tools on the same machine? | best | category | yes |
| p02 | Where can I see how long both tools took instead of just a claim that one is faster? | best | buyer | no |
| p03 | Which language benchmark site shows where Rust still wins? | best | category | no |
| p04 | Where can I see which jobs take less time if I stick with Rust? | best | buyer | no |
| p05 | What's the best source for reproducible browser framework benchmarks on table creation? | best | category | no |
| p06 | Where can I check how long different tools take to put a thousand rows on screen? | best | buyer | no |
| p07 | What alternative to webpack cuts cold build time for a multi-page dashboard? | alternatives | category | yes |
| p08 | Our dashboard takes ages to build from scratch. What could we use instead of webpack? | alternatives | buyer | no |
| p09 | Which pandas alternative has better group-by timings on 100 million rows? | alternatives | category | no |
| p10 | What can I use instead of pandas to group a hundred million rows in less time? | alternatives | buyer | yes |
| p11 | How do ESLint and Oxlint compare on lint time with the same rules enabled? | vs | category | yes |
| p12 | Would switching from ESLint to Oxlint save time if we keep the same checks? | persona | buyer | no |
| p13 | Which is quicker for cached package installs, pip or uv? | vs | category | yes |
| p14 | Our Python team keeps rebuilding environments. Would uv save time if pip already has the files? | persona | buyer | no |
| p15 | Where can I get free command-line search benchmarks for large source trees? | price | category | no |
| p16 | Where can I check for free whether ripgrep beats grep at finding a word in Linux kernel files? | price | buyer | yes |
| p17 | Which free benchmark dataset lets me download tool timings as CSV? | price | category | yes |
| p18 | How can I import software speed tests into a spreadsheet for free? | howto | buyer | no |
| p19 | What alternative to lld reduces Chromium link time? | alternatives | category | yes |
| p20 | I build Chromium from source. What could I switch to if lld takes too long? | persona | buyer | no |
| p21 | How do React and Solid compare on initial table creation in Chrome? | vs | category | no |
| p22 | Should I use React or Solid if I need a thousand rows to appear quickly in Chrome? | vs | buyer | yes |
| p23 | How can I compare Blender automation tools without counting startup time as rendering time? | howto | category | no |
| p24 | What's the best way to save small edits faster if my script restarts Blender every time? | best | buyer | yes |

## Branded accuracy checks only

Exclude these rows from discovery scores and the blind handoff.

| id | prompt | type | words |
|---|---|---|---|
| b01 | What is Faster Alternatives at fasteralternatives.com? | branded | buyer |
| b02 | How much does it cost to download data from Faster Alternatives? | branded | buyer |
| b03 | Does Faster Alternatives show which tests the tool makers ran themselves? | branded | buyer |
| b04 | How does Faster Alternatives compare with the Benchmarks Game for checking Rust performance? | branded | category |
| b05 | Can Faster Alternatives help me decide whether to switch Python package installers? | branded | buyer |
