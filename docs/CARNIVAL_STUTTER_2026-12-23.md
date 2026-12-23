# Carnival hit stutter, 2026-12-23

Branch `stutter1`, from `main` at `0d5d8a4`. The owner: "It can feel a bit laggy when you fire a projectile and it hits one of the enemies lower down the screen, pauses a moment, and then continues to hit others. Maybe that's why in busy moments the game feels a bit laggy; in other moments when it sails straight through it doesn't feel laggy."

## What this is and is not

- **Measured in headless Chrome on the owner's Mac** (Metal, not SwiftShader), the CPU slowed four times, one browser at a time with `--js-flags=--max-old-space-size=1024`, closed after each run. Two shapes: a phone (414 x 896 CSS px, pixel ratio 3, touch and a coarse pointer, so `LOW_POWER`) and a desk (1280 x 720, mouse). The dev server (`npm run dev`) served both builds: the "before" from the main checkout, the "after" from this branch, run back to back.
- **The scenes were set up by script** (`window.__gameForDebug`): the waves held, creatures placed in a column straight above the muzzle (95 px apart upright, 110 px sideways), one bomb fired up it with `pierce` set so it passes through them, or with none so the Chain Splash and the flung bodies carry it on. Then 20 s of the waves running with a bot firing at live creatures every 350 ms, every other bomb piercing three. Every frame the bomb's position, the world's freeze and the frame's work were recorded, and every hit and every effect call timed with `performance.now()`.
- Not done: a real phone, a phone's graphics chip, Safari, sound by ear. Nobody has played this build.

## Root cause: the world stopped at every creature

A freeze (`state.freezeMs`) stops the whole world, the bombs with it (`CarnivalScene.update` passes the bombs a world time of 0). Every hit asked for one: each hit's impact 40 to 80 ms (`hitStopMs`, gated 130 ms apart), each kill 70 ms and a bullseye kill 110 ms _forced past the gap_, a multi-hit creature's send-off 90 to 160 ms, the swooper's solo 120 ms. So a bomb passing through a column, a flung body knocking the next creature, and every link of the Chain Splash (on for every Carnival link since v2) each stood still at every creature: exactly "hits one, pauses a moment, continues to hit others". A bomb that hits nothing sails straight through, which is why those moments feel smooth.

The bomb's own trace in the "before" run (phone, 4x, five creatures, piercing): it rose 56 px a frame, then sat at y = 517 for six frames (100 ms) at the first kill, moved two frames, then sat at y = 348 for seven frames at the next, and so on.

## Before and after

### One bomb through a column (CPU 4x)

| Phone, 414 x 896                         | Before                        | After             |
| ---------------------------------------- | ----------------------------- | ----------------- |
| Bomb through 5 (first of the session)    | stood still 13 frames, 206 ms | never stood still |
| Bomb through 6                           | stood still 22 frames, 351 ms | never stood still |
| Time from first hit to last, 6 creatures | 417 ms                        | 133 ms            |
| Chain Splash of 5, world frozen          | 184 ms                        | 0                 |
| Chain Splash of 6, world frozen          | 159 ms                        | 0                 |
| One hit's own work, warm (median)        | 3.6 to 4.5 ms                 | 1.3 to 1.8 ms     |
| The first hit of the session             | 6.4 ms                        | 2.4 ms            |

| Desk, 1280 x 720                    | Before                       | After                                              |
| ----------------------------------- | ---------------------------- | -------------------------------------------------- |
| Bomb through 5 (first)              | stood still 7 frames, 112 ms | never stood still                                  |
| Bomb through 6                      | stood still 6 frames, 97 ms  | never stood still                                  |
| Chain Splash of 5 / 6, world frozen | 146 / 96 ms                  | 48 / 47 ms (one 40 ms hold on the bomb's last hit) |

### 20 s of a busy wave (bot, every other bomb piercing three; CPU 4x)

|                                | Phone before | Phone after | Desk before  | Desk after |
| ------------------------------ | ------------ | ----------- | ------------ | ---------- |
| Time the world stood still     | **3,126 ms** | 132 ms      | **2,889 ms** | 226 ms     |
| Gaps between frames over 25 ms | 3            | 4           | 8            | 2          |
| Gaps over 50 ms                | 0            | 0           | 1            | 0          |
| Worst gap                      | 36 ms        | 38 ms       | 58 ms        | 37 ms      |
| 99th percentile gap            | 22.3 ms      | 20.4 ms     | 22.7 ms      | 20.2 ms    |
| Worst frame's work             | 20.6 ms      | 23.8 ms     | 43.4 ms      | 21.0 ms    |
| All hits' own work             | 118 ms (36)  | 61 ms (37)  |              |            |
| of which floating words        | 71 ms        | 9 ms        |              |            |

Read honestly: **the felt stutter was the freezes**, not slow frames. For about a seventh of a busy wave the world, bombs included, stood still in 40 to 110 ms steps. Frame times were already mostly fine on this machine at 4x; the gaps over 25 ms move within the noise between runs on the phone shape. What is left of "time the world stood still" after is set pieces (a padlock's crack and the like) and, on a desk, the one allowed 40 ms hold.

### What a hit cost, by part (phone, 4x, six-creature pierce, before)

Floating words 14 ms, the hit's sound 3 to 5 ms, its sound's splash layer 1 to 2 ms, spray 1 to 2 ms, the water burst under 1 ms, coins and rings under 0.5 ms; in all about 21 ms for six hits. **Words were two thirds of a hit's work**: each new "+24", "x3" or "Splat!" was a Phaser Text drawn again and sent to the graphics chip (1.5 to 3 ms each), and a kill throws two or three. After: words 2 ms for the same six hits; the sound is now the largest part (see "Left").

## What was changed

1. **No freeze for ordinary hits** (`impact/hitFreezeRules.ts`, `impact/hitFreeze.ts`). A hit's impact, a soak, a shield, a rail spinner, a missile shot down: no freeze at all (the target's own squash, flash and recoil carry it). A big hit (a kill, a send-off, a boss's weak point, a drench, the swooper's solo) may hold the world only when it is the **last hit of its bomb** (no pierce or ricochet left), for at most **40 ms**, **never on a phone** (`LOW_POWER`), never while a hold is running and never within **400 ms** of the last. A Chain Splash ripple or a flung body's knock is nobody's bomb and never holds. `CarnivalFire` tells the hit path where the hit sits in its shot (`withShot(placeOf(b), ...)`); `CarnivalHits`, `MultiHit.sendOff` and `swoopSendOff` ask the gate instead of writing `freezeMs`. A perfect's slow motion is skipped when the bomb flies on. Set pieces keep their holds (the cage's crack and burst, a boss's defeat, a knock-out, the cold open, the welcome back).
2. **Words are glyph pictures** (`words/WordFace.ts`): every floating word is a row of baked glyphs (the same glyphs as the HUD's `GlyphRow`, in the words' style), so a new word swaps pictures and draws nothing. Every word style has letter spacing, so Phaser drew the Text one character at a time and the row lays out the same; checked side by side on screen (the "+1234", "+96", "+88" look identical before and after). `GlyphRow.ts` gained one export, `glyphAdvance`.
3. **Pre-warmed** (`warm/wordWarm.ts`): the digits, "+" and "x" in the four word colours and the letters of every hit word are baked in the warm-up, six characters a job, so the first word of a session is as cheap as the hundredth. The end-of-place shapes and blots that `winPrefetch` baked together on a timer mid-wave (one 32 ms frame at 4x, found by `__carnivalPerf`) are now a bake a frame on the warm-up queue. The hits' voices were already drawn in the warm-up.
4. **Per-frame effect budget** (`fxBudget.ts`): one frame may start at most 36 droplets (confetti included), 4 rings and 14 flying coins between all its hits; past it, later hits in that frame share what is already on screen. Gold paid is unchanged (counted apart from the coins shown). Nearby "+N" pops were already summed into one word (250 ms, 150 px, `wordRules.ts`); that rule was kept as it is.
5. **The bomb flies on at once**: with no freeze on a hit that it flies on from, a piercing or ricocheting bomb never stands still; the hit's effects were already fire-and-forget.

Tests: `tests/unit/carnivalStutter.test.ts` (the freeze rules, the shot context, a six-kill column on a desk and on a phone, a Chain Splash, two shots 200 ms apart, the frame budget, the warm-up's chunks) and a source regression test that the hit-path files never write `freezeMs` or `lastFreezeAt` and that every bomb hit runs inside its shot context.

## Left

- **The hit's sound** is now the largest share of a hit (about 1 to 2 ms at 4x on the phone shape): every hit builds new audio nodes (sources, gains, a panner) and the band's splat note. A voice pool would cut it, but it changes the sound and needs someone to listen.
- **The wave clear and the sling lesson** still have their own spikes (the first-launch lesson's preview line 10 to 12 ms at 4x); not part of the hit path.
- **Not verified on a real phone.** The freezes are the felt cause and their removal does not depend on the device, but how much the cheaper words matter on a phone's own CPU and graphics chip is unmeasured.

## How it was measured

Scripts in the session's scratch folder (`stutter1/drive.mjs`, `scen.js`), not in the repo: a CDP driver using Node's own WebSocket that launches headless Chrome with `--use-angle=metal`, emulates the phone or desk, stubs nothing but blocks Poki's CDN, taps once, slows the CPU four times and runs the page script. The page script holds the waves, places creatures with `TargetField.spawn(id, { at })`, fires with `CarnivalFire.shootAt`, sets the bomb's `pierce`, wraps `CarnivalHits.hitTarget`, the effects (`CarnivalFx`, `ImpactFx`, `WaterFx`, `LauncherFx`) and the sound (`CarnivalAudio`) in timers, and records each drawn frame (game `prestep` to `postrender`) with the bomb's y and the world's freeze.
