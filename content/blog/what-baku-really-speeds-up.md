---
title: What does Baku really speed up in Blender?
description: Baku saved one change to a scene in 53 ms where Blender needed 720 ms. It is not faster at 3D. It skips starting Blender again, and that has limits.
published: 2026-12-24
updated: 2026-12-25
answer: Baku speeds up the wait before the work, not the work. It keeps Blender open between commands, so a small scripted change took 53 ms instead of 720 ms in our test. Renders were not timed, and Baku runs Blender itself.
sources:
  - label: Our own run, with every number and the scripts
    url: /runs/blender-baku
    date: 2026-12-25
  - label: Baku, its README
    url: https://github.com/anomalyco/baku
    date: 2026-12-24
corrections:
  - date: 2026-12-25
    text: We timed both again, on a computer that did nothing else. The first version of this article gave 1,348 ms for Blender and 159 ms for Baku, a lead of 8.5 times, from a busy machine.
---

[Baku](https://github.com/anomalyco/baku) stands at 13.6× beside [Blender](/faster-than/blender) on this list. That number is real, and it is easy to read too much into it.

## What we timed

We made a scene of 400 spheres. The job: move one sphere, make it larger, save the file. That is what a script does, or an AI agent working on a scene in small steps.

Blender 5.2.5 was started from the command line for every change, which is the usual way to script it. It starts, reads the file, makes the change, saves and quits. The middle of twenty runs was 720 ms.

Baku 0.7.5 had the scene open already. It made the same change and saved in 53 ms, again the middle of twenty runs.

## Where the time went

The change itself takes almost no time in either. The difference is starting up and loading the file. Baku starts a Blender without a window once and leaves it running, so the next command finds the scene open.

That also means Baku is not a second 3D program that beats Blender. It is a way to talk to Blender, and version 0.7.5 runs Blender 5.3 inside.

## When the lead gets smaller

- **For the first change.** Opening the scene in Baku took 60 ms, with Baku itself already running. Count that and the first change takes about 113 ms, a lead of 6.3 times.
- **When you work by hand.** If Blender is open on your screen, you are not waiting for it to start, and this number means nothing to you.
- **When one script makes all the changes.** Start Blender once, change 400 objects, save once, and you pay for one start.
- **When you render.** We did not time renders. The renderer is Blender’s, so we would not expect a lead like this one.

## Who should care

Anyone whose program changes a scene step by step and looks at the result in between. A hundred small steps cost about 72 seconds of waiting with a fresh Blender for each, and about five seconds with Baku, on our machine.

Our machine was a rented virtual computer with nothing else to do. The times spread from 683 to 890 ms for Blender and from 50 to 68 ms for Baku. The [scripts are on the page of the run](/runs/blender-baku). If you get other numbers, we would like to list them.
