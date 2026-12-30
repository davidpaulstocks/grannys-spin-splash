# Low-end phones: tiers instead of a cliff (30 Dec 2026)

Brief: Poki's 30c playtest (`docs/PLAYTEST_30C_READ_2026-12-30.md`, finding 3): 5 of 11 players ran at 9 to 19 fps, 4 of them lost the 3D by themselves (`r3d/off/auto` at 5 to 11 s) and then saw a 2D game that looked stalled. The owner wants 3D for everyone. Kill switch: `TIERS_ON` in `src/r3d/quality/quality.data.ts`, and `?tiers=0` in a test-link build (the old one-step-at-a-time watch, then off, comes back).

## What was measured

`tools/r3d/lowend-run.mjs` (new; CDP, headless Chrome, 390x844, dpr 2 or 3, CPU throttle 4x or 6x, touch, the first 30 s of the Garden from load, a sling pull each second; optional `--cpuprofile`, `--mem`, `--cores`, `--shots`). Honest limits: Chrome's GPU is software (SwiftShader) and is not slowed by the CPU throttle, and the Mac was loaded by other agents (load average 7 to 9), so absolute fps are low and noisy; only same-hour comparisons mean anything.

1. **A CPU profile of the main thread was 64% idle and 17% "(program)".** The 3D Garden is GPU/draw bound, not JavaScript bound: the costs are what is drawn, not game code. Dropping one decorative layer at a time (`v1look`, `life`, `v5env`, `v3life`, `paper`, `light`, `air`, `rigged`, `baked`, `stage3d`, `v4cam` each `=0`) moved nothing measurable (13.4 to 15.6 fps against 14 to 17.6 for the whole stack): **no single layer is the cost; the sum is.** Pixels matter less than expected (full tier: dpr 1 18.5 fps, dpr 2 about 14, dpr 3 at 6x 10.5).
2. **The tiers separate cleanly** (held with `?tier=`, 4x, 10 to 20 s, two rounds): full 4.6 to 4.9 fps, mid 15 to 16.4, reduced (stickers) 21.9, flat (3D off) 28.6 to 30.9. So mid is about 3x full and reduced a further 40%.
3. **The cliff:** old rule = full, then 26 fps floor, one step per 3 s window, and under 8 fps the 3D is off for the session. In the profile the old build sat at 6 to 8 fps for 10 to 20 s before changing anything and turned the 3D off at 24 to 33 s (`why: slow`).
4. **The stalled look has a second cause, not only fps:** the world's clock clamped each frame to 50 ms (`CarnivalScene`, `ShooterDirector`, `RushDirector`), so at 9 fps the creatures moved at 45% speed while the wave clocks ran on real time. That is the "pumpkin cluster barely moving, progress bar a sliver" in both paths. Density, size and pacing rules do not depend on 3D (`spectacle`, `calm`, `waveDirector` never read the 3D flags); the 2D fallback differed only in speed.

## What was built

- `src/r3d/quality/quality.data.ts`: the data. Tiers **full (A)**, **mid (B)**, **reduced (C)**, **flat** (3D off, last resort). Per tier a plan: sharp, bodies, body cap, pixel ratio (2 / 1.5 / 1.25), and switches for weather and drifters, coin glow, haze (fog, light shafts, dust, petals), bomb streaks and camera breath. Mid keeps 3D creatures (the nearest 10, a boss always) and drops every decorative layer; reduced makes creatures stickers.
- Start tier from device facts (`startTier`): computers and iPhones full; Android full at 8 GB and 8 cores, mid at 4 GB and 6 cores or when it does not say, else reduced. `tierNow` / `planNow` (`tierNow.ts`) hold the session tier (kept in `sessionStorage`), read many times a frame, so the link's words are read once.
- The watch (`TierWatch`, pure, `tests/unit/tiers.test.ts`): 1.2 s grace, then 2 s windows; under 40 fps steps to mid, under 28 to reduced, **one tier a window, two only under 10 fps**; after a step it has its own grace. The first decision is about 3 s after the stage is up. **3D goes off only at the lowest tier, under 8 fps, two windows in a row**, and shows nothing. `TierGovernor.ts` applies it (soften pixels, creatures to stickers, re-fit); a villain on the wall defers the sticker swap for at most 2.5 s of real time, and not at all under 10 fps (it used to count clamped 50 ms frames: 4 s of deferral took 16 s at 5 fps and was the main reason the old build changed so late).
- The launcher overlay (`R3dCarnivalHost`) no longer leaves at the first slow window: only at a crawl, twice in a row (`R3dPerf.giveUp`). Funnel names unchanged (`r3d/off/auto` is still the only 3D-off report; budget stays 115).
- **The world clock steps up to 80 ms a frame** (`LAG.maxMs`, `src/systems/lagClamp.ts`), so the world runs at full speed down to 12.5 fps and at 70% at 9 fps (was 45%). Same in 2D and 3D.
- LOW_POWER paths are untouched (the tiers only add lighter states; nothing got heavier).

## Before and after (low4 = 4x, dpr 2; low6 = 6x, dpr 3; same hour, alternating runs, fps over the window, new / old)

| window | low4 | low6 |
|---|---|---|
| 10 to 20 s | 10.8 and 12.9 / 7.2 and 8.0 | 7.7 and 9.3 / 6.1 and 6.1 |
| 20 to 30 s | 15.5 and 14.7 / 16.5 and 17.2 (old is already in 2D here) | 14.2 and 15.0 / 26.8 and 11.8 (old is in 2D) |
| 3D turned off | never (settles at reduced, about 13 s in) / 30.2 and 30.6 s | never / 24 and 32.9 s |
| first playable frame | 7.1 to 7.2 s / 7.1 to 7.4 s (unchanged) | 7.7 to 8.2 / 7.6 to 8.2 |

Read plainly: the new build steps down 4.5 s after the stage is up (about 13 s of wall clock here), is 25% to 80% faster in the 10 to 20 s window, and never drops the 3D (the old build's first step was not timed). In the 20 to 30 s window the old build's 2D fallback is, on this software-GPU proxy, as fast or faster than reduced 3D (about 15 fps against 16 to 27): the price of keeping 3D on a machine that cannot draw it. Frame sheets: `reports/lowend-low4-new-low4-2-{4,12,30}s.jpg` (reduced at 30 s still shows the stage, creatures, hearts and the padlock climax).

## Not seen / left

- No real phone. SwiftShader is not a phone GPU: the tier thresholds (40 / 28 / 10 / 8 fps) and the start-tier rules are untested on devices; `fps-lt20|20|30` from the next playtest is the check.
- Reduced still costs about 40% more than flat in the proxy; a lower pixel ratio for reduced (1.25 now), a cap on the Phaser canvas below 1.25 and dropping the launcher overlay's own canvas are the next levers.
- The lag clamp was unit-tested and argued, not measured in the page (world time is not exposed).
- Frame time per layer at a fixed tier could not be separated here (point 1); a real-device trace is needed to rank them.
