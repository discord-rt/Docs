---
title: Stability
description: What can change between versions, and how to write code that keeps compiling.
source: docs/STABILITY.md
---

From version 1.0 on, a bot that compiles with one version compiles with every later 1.x too, if it keeps to three rules. That also holds for 2.0, which only adds voice. Discord adds things all the time, and so will this library.

- **End each `match` with `_ => {}`** on `Event`, `Error` and any other enum. New versions add variants.
- **End each pattern of a struct with `..`**, as in `Event::Other { name, .. }`. New versions add fields to models.
- **Don't build models by hand.** Types such as `Message` and `Channel` get new fields. `from_json` makes them from JSON.

## What doesn't count

- What Discord changes on its side. If it removes an endpoint, the function for it goes in the next version.
- `raw` and every `Value`, which are Discord's own data. How `{:?}` shows them may change too.
- The crates below `library` besides `discord_rt`. A bot reaches `json` and `permissions` through it.
- `discord_voice`, until it has shown itself in real calls. It is new in 2.0, and its names may still change in 2.2. Listening may stop working at any time, since Discord doesn't promise it.
- `discord_mock`, the pretend Discord for tests. It gets stricter as it learns more of Discord, so a test may fail with a newer version. Its functions stay.
- The texts of errors, and what the library writes to the terminal.
- Rattle. It is a research preview that changes, and this library works with exactly the version in `toolchain`.

A fix for a security problem may break these promises. The release then says so.

## Every example compiles

`//doctest:examples_test` builds each example in the comments and in these documents, so they can't be out of date.
