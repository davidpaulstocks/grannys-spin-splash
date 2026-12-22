# Carnival QA, second reviewer, 2026-12-22 (branch `fable-review`)

A game-feel and QA review of the Carnival prototype (`?verb=carnival`) at `dc1b3da`, the first look at the themed waves, the calm before the boss, the Great Gong, the lock-on brackets, the corner cage and the single word manager all running together. The question asked: what would a demanding 8-to-14-year-old, or a Poki reviewer, find confusing, ugly, janky, unfair, boring or broken in the first three minutes and across a boss.

Hearts and jeopardy, and launcher art, were being built by other helpers at the same time and were left alone.

## How it was played

- **Where:** the app's browser pane, a dev server of this worktree, sound off, at 1280x720 (2x pixels, mouse, `?ctl=point`) and 414x896 (2x, touch user agent, `?ctl=sling`). The Garden from a cold start five times at 1280 and once at 414, through the boss; one win into the Kitchen; three lost bosses.
- **Clock:** the pane does not run animation frames, so the game loop was stepped by hand at 60 Hz with `Date.now` and `performance.now` replaced by one virtual clock (tweens run on it too).
- **Input:** the pane's real pointer for the first hovers and clicks at 1280; after that a bot that sends real DOM mouse events to the canvas (move, press, release at a live target, once every 0.8 s, 80% on target unless stated). At 414 a bot that sends real touch events and works the sling the way a child would: press, drag back, sweep sideways until the preview locks, release.
- **Two traps in the harness, both caught:** (1) the test build's control-switch button (top left, under the coin counter) takes any press on it, so a bot that shot a bunny sitting there silently changed the scheme to the sling for the rest of the browser session; runs made in that state were thrown away (it is finding 18). (2) Calling `debug().startBoss()` while the director is still in a wave leaves two bosses; the leftovers that produced are not reported.
- **Not done:** no sound was heard, no real phone, no human child. Frame times are CPU time in a hidden pane on a fast Mac, not a device measurement. Balance numbers are a bot's.

## Findings, by severity

"Fixed" means fixed on this branch, with a unit test where the logic is pure, and seen again in the pane afterwards unless stated.

### 1. Wave 3 nearly always ran to its 22-second clock, ending on one slow target that vanished unkilled. **Fixed.**

- **Seen:** in four runs out of five at 1280, wave 3 lasted 22 to 26 s (waves 1, 2, 4 and 5 lasted 7 to 17 s). The 12 bunnies were gone about 10 s in; the rest was the piggy zeppelin alone. A child-paced bot had it at 4 of 20 hit points when the clock ended the wave; it went in a poof, paid nothing for the kill, and the game said WAVE CLEAR!.
- **Repro:** fresh Garden, play to wave 3, shoot once every 0.8 s. Log the field every 2.5 s: `piggy_zeppelin` appears at y -145 (off screen) at 4.5 s, is first shootable about 7 s in, and is the only target from about 10 s.
- **Root cause:** `targets.bigger.data.ts:44` (20 hit points), against `WAVE_BEATS.timeoutMs` 22000 (`waves/waveThemes.data.ts`) and `SUB_BOSS_AT_MS` 4500: about 15 s is left to land 20 hits. Hit-stop also stretches the wave in real time (the clock runs on world time), which is why it measured up to 26 s.
- **Fix:** 12 hit points. Spawned alone and shot at the same pace it now falls in 8.8 s. Test: `carnivalQaFable.test.ts`.
- **Still open:** the zeppelin sways half off the right or left edge (seen at x 1136 with a 330 px body, and leaving at x -130), with its lock-on brackets cut by the screen edge; at 414 it comes in through the coin counter and chain meter (finding 13).

### 2. The game's own pauses destroyed the chain. **Fixed.**

- **Seen:** chain at a wave's clear against chain when the next wave's first target arrived: 8 to 1, 12 to 1, 97 to 24, 42 to 5, 49 to 1. In the boss's entrance (2.4 s, nothing can be hurt): 88 to 44.
- **Repro:** build a chain in a wave, stop shooting at WAVE CLEAR!, read `_combo.chain` when the next wave's run begins.
- **Root cause:** `Combo.tick` (`carnivalRules.ts:49`) halves the chain every 1.4 s with no hit. Clear (1.5 s), breather (0.8 s), tease (0.9 s) and intro (1.0 s) are 4.2 s with nothing thrown: three halvings. CARNIVAL_RULES says "eases to half, once per quiet window"; in practice a 49 chain became 1 because the game stopped throwing.
- **Fix:** `Combo.hold(dtMs)` pushes the quiet clock along while `chainHeld(...)` is true (`waves/waveRules.ts`): every beat of a wave but its run, the calm, and the boss's entrance. Called from `WaveShow.frame`. After: 7 to 7, 8 to 8, 57 to 57, 31 to 32. A quiet spell during play still halves it.

### 3. Each wave opened with a row of decoys. **Fixed (a first step).**

- **Seen:** the wave intro puts five full-colour pictures of the wave's creature in a row in the middle of the field, the same art as the real targets at about 60% size, while the real ones are still off screen. Wave 1 has no intro hold, so the row stands over live play for a second.
- **Repro:** fresh Garden at 1280, first click on the villain, then click the middle bunny of the row at about (700, 390) logical: `shots` goes up, `kills` does not; the real bunnies were at x -57 and 1337.
- **Root cause:** `waves/IconRow.ts` draws the theme's pictures with nothing to mark them as a sign.
- **Fix:** a dark card behind the coloured row (`PLATE_ALPHA`, `PLATE_PAD_PX`), faded with it; the tease silhouettes get none. Seen at wave 5: it reads as a banner under the wave's number.
- **Still open:** it is still creature art in the field. Better: move the row up under the wave dots with the progress row, or make the icons round badges. The tease (dark silhouettes over a brown fence, 0.85 alpha) reads as smudges; nobody will learn the next wave from it.

### 4. A lost boss undoes what the player did and explains nothing. **Not fixed (design).**

- **Seen at 414, two padlocks broken, then the boss left alone:** coins 14,494 to 10,871; the end card says "So close!" and "+10,871" with the boss at full health, standing in the middle of the stage under the words (it has not gone anywhere, though the banner said it got away); then wave 5 starts again with **both broken padlocks back on the cage**, the first lit at once.
- **Repro:** reach the boss with `locks: 2`, do nothing for 42 s, wait for the retry: `_arc.broken` is 0.
- **Root cause:** `CarnivalScene._nextRound` remakes the arc (`_remakeArc`, a new `ArcStage`, broken 0) on a retry as well as on a new round; `startNextRound` (`carnivalState.ts:81`) keeps `wavesCleared` at 4 so the locks re-light, but they must be broken again. `CarnivalResults.show` (`CarnivalResults.ts:59`) says "So close!" whatever the boss's health, and prints the bank as a gain.
- **Fix proposed:** on a retry keep the broken padlocks (`ArcStage` needs a "start with n broken", and the cage controller the same); say "So close!" only under about a third health, else "Try again!"; show what was lost, or nothing, not "+bank"; fly the boss off before the card. The hearts work may replace this whole beat, so it was left.

### 5. The "+N" over a target was 2.5 times what the counter gained at 1280. **Fixed.**

- **Seen:** "+96" floats up, the counter goes 31 to 68. Every kill, the wave clear ("+120" for 48 coins), the gong.
- **Root cause:** `CarnivalHits.pay` scales by `payOrientation` (0.4 sideways, `LANDSCAPE_PAY`) and by `payMul` after the caller has already drawn the number.
- **Fix:** `pay` returns what the counter gained; the kill, the thief's "Got it back!", the boss body hit, the wave clear and the gong print that. After: "+11" for 11, "+14" for 14.
- **Still open:** the chain bonus words and the cage tally were not audited.

### 6. A wave nobody played still said WAVE CLEAR! with a star and coins. **Fixed.**

- **Seen:** with no input the game's own lure shot now and then and the waves ended by the clock; five WAVE CLEAR! stamps and +60 to +180 arrived for doing nothing. `clearReason` was passed to `WaveShow._clear` and thrown away (`void reason`).
- **Fix:** `clearWord(reason, hit)`: a wave the clock ended with nothing splashed says WAVE OVER! in white, with no stamp, stars, coins or cheer. Anything splashed is still a clear. Unit-tested; not seen in the pane, because the lure nearly always lands one hit.
- **Still open:** a timed-out wave with one hit of twenty is still CLEAR with one star. Consider two words by share hit.

### 7. The Great Gong's payoff is upstaged by a chain word. **Not fixed.**

- **Seen:** struck during wave 4; the chain crossed a tier on the same hit, so "BIGGER SPLASH!" (64 px, centre) covered the gong while "GONG!" was a small fading word above it at (560, 116).
- **Repro:** `__greatGongDebug.now()`, wait for it to reach the middle, shoot it with a chain near a tier.
- **Root cause:** `GreatGongDirector._strike` (`greatgong/GreatGongDirector.ts:226`) uses `fx.float`, not the banner; `bannerRank` gives the chain tier word rank 2.
- **Fix proposed:** give the rail host the HUD and shout GONG! as a rank 3 banner (add `GONG` to the first pattern in `words/bannerRules.ts`). `RailSet.ts` is at 300 lines, so the host interface could not take the extra line in this pass.

### 8. The gong's strike costs a long frame. **Not fixed.**

- **Seen:** the frame of the strike took 57 ms of script on a fast Mac (the next four 10 to 16 ms; ordinary frames under 2 ms). On a mid-range phone that is a visible hitch at the game's biggest moment. One strike measured; it may be first-use cost.
- **Root cause (likely):** `_strike` makes 70 rain coins, 22 burst coins, 30 confetti, three rings and up to 14 knocks in one frame.
- **Fix proposed:** spread the rain and the knocks over the ripple's 650 ms (the `Later` list is already there), and warm the pools during the gong's 1.5 s warning.

### 9. A beaten boss left its grumpy ring and coin-purse bubble on screen through the whole rescue. **Fixed.**

- **Seen:** after BOSS DOWN!, a 648 px red-brown ring and a small purse bubble stayed where the boss had been for the 7.7 s until FREE!, over the freed creature and the fly-past.
- **Root cause:** `TargetMark.update` showed a mark while its target was alive and live; the boss's target stays both through `defeat` and `rescue`.
- **Fix:** `BossDefeat` sets the target's hit points to 0; `markShown` (`splashRules.ts`) hides a boss's mark at 0. Seen: no `carn_mark_*` visible in the rescue.
- **Still open, seen in the same frame:** the lit padlock's white ring and glow stay in the top-left corner after the cage has moved to the middle for the rescue (`CageFx`); and the zoom of the rescue crops the coin counter at the screen's top edge.

### 10. The boss's entrance: name card, lock-on and bubble pile on its face. **Not fixed.**

- **Seen at 1280:** a full-width dark band with "Baron Crow-Bar" across the boss's head, the gold lock-on brackets and dashed ring on top of the band, a "no music" bubble beside it. The lock-on engages on a boss that cannot be hurt yet.
- **Root cause:** `bosses/BossShow.ts:67` (the card, centre minus 40) and `controls/lock/LockOn.ts` know nothing of each other; the boss is a hittable during `intro`.
- **Fix proposed:** no lock-on while `boss.state === 'intro'`; put the name card below the boss or keep it to the boss bar's name, which appears a second later anyway.

### 11. "Half the screen goes dark" after a lost boss (the earlier review's O11): explained. **Not fixed.**

- **Seen:** one second into the retry the right half of the stage is under a hard-edged dark rectangle; it slides off to the right over about a second.
- **Root cause:** it is designed: the CAGING drama's "shadow sweeps the stage" (`rig/drama.data.ts:37`), drawn by `rig/DramaRig.ts:39` as a flat rectangle 0.9 of the view wide. Mid-sweep it covers half the screen and reads as a rendering fault. It plays on every retry and every new round.
- **Fix proposed:** a soft-edged shadow (the vignette texture, or the boss's own silhouette as `waves/BossShadow` does), or drop the action from a retry.

### 12. Winning costs coins, and the tally disagrees with the counter. **Not fixed (jeopardy is being redone).**

- **Seen at 1280:** a boss fight won in 10 s took the counter from 7,521 to 6,343, with "-455", "-673", "-1,093" printed over the coin counter itself (the only text overlap the sampler found in the whole session). Then FREE! counted up "+7,831" beside a counter reading 6,344.
- **Root cause:** `CarnivalLosses` (missiles cost up to a quarter of the bank a round); `FreedBeat.show(s.roundGold, ...)` in `CarnivalScene._endRound` shows the round's earnings without `roundLost`, where the loss card subtracts it.
- **Fix proposed:** `roundGold - roundLost` in the tally; the "-N" a little right of the counter.

### 13. Singers and big targets sit on the cage and the HUD and hang off the edges. **Not fixed.**

- **Seen:** at 1280 a crab and a flamingo singer on top of the corner cage with its lit padlock, a "+48", "Up!" and "x83" in the same 150 px; a frog singer cut by the right pillar with its lock-on brackets clipped. At 414 a dinosaur singer half off the left edge, a crab over the wave dots, the zeppelin over the counter and chain meter, and at the wave's clear a toucan drawn over the star stamp.
- **Root cause:** singers' seats and the giants' entry paths do not avoid `cageLayout`'s corner, the top strip or the stamp; the play-area line fixed the bottom only.
- **Fix proposed:** reserve the cage's box and the top strip in the singer seats and in `sway`/`hover` paths; give the stamp a depth above the field.

### 14. The wave's progress row is too small to read, and at 414 it runs into the chain meter. **Not fixed.**

- **Seen:** 8 to 20 creature pictures of 22 px (16 px from 13 up) under the wave dots: about 9 to 12 CSS px on a phone, dark on a dark shelf in the Kitchen. At 414 with 13 or more slots the row starts under the chain bar and the two read as one cluttered strip.
- **Root cause:** `waves/waveLayout.ts:25-28` and `meterLayout`.
- **Fix proposed:** one icon and a count ("picture 7/13"), or a single bar that fills; keep it left of the wave dots, not under the chain meter.

### 15. The banner sits where the shooting is. **Not fixed.**

- **Seen:** "NICE!", "BIGGER SPLASH!", "PERFECT!" at 64 px across the middle of the field (`CarnivalHud.ts:117`, centre minus 40), over the target that is locked and being shot, its brackets and its word ("Fa la!"). The word manager keeps small words out of the banner; nothing keeps the banner off the action.
- **Fix proposed:** chain words in the HUD strip beside the chain number at half the size; keep the centre for wave, boss and FREE! only.

### 16. An idle player is told PERFECT! x6. **Not fixed.**

- **Seen:** with no input for 6.5 s the game's own first shot hits the villain: "PERFECT!", "x6", "+56", "Wahey!", "Kaboom!", the wave-1 row and three bunnies all in the middle at once. It is a strong lure, but it praises the player for nothing and "WAVE 1" is dropped behind PERFECT! as stale (`BANNER.staleMs` 1200).
- **Fix proposed:** no banner word and no chain from the lure's own shot.

### 17. Small things seen

- **The crown does not ride the blaster at 1280.** It is placed from the pivot's x and a fixed distance from the bottom (`coldopen/Trophy.ts:53`), so when the rig slides and tilts toward the aim the crown floats on the grass beside it (seen 100 px away).
- **Rescue is long and noisy:** 7.7 s from BOSS DOWN! to FREE! in which filler ducks, pigeons and balloons keep crossing (the director is still in its boss phase and `_pushFiller` runs). Stop the filler once the boss is beaten.
- **Boss bombs stack on the boss at 414:** five bombs in front of its body; the sling's lock takes the bombs first.
- **Calm before the boss:** the dim works; the looming shadow (0.75 alpha silhouette on a 0.55 dim over a brown fence) is nearly invisible, and the calm lasted 1.0 to 1.2 s in every run because the last clear has already emptied the wall. It does not yet read as a held breath; 1.8 to 2 s with the rumble would.
- **Balloons rise through the bottom band** (seen at y 544 to 600 of 720, below the play line at 490): allowed by the play-area note, but they are the only things there.
- **Kitchen after the Garden:** the flat pastel backdrop next to the painted garden looks like another game. Art, not touched.

### 18. Test builds only: the control-switch button eats shots

- **Seen:** a press within the round button at the top left (`controls/CtlSwitch.ts:32`, at `view.top + 170`) cycles the control scheme and stores it for the session; targets fly under it. A play-tester loses the mouse scheme without knowing why. Move it out of the field (a corner of the bottom band) or require a long press.

## What was checked and found sound

- Wave flow: intro, run, clear, breather, tease, calm, boss in order in every run; a lost boss replays wave 5 and the boss with fewer hit points; no console error in any run.
- Text overlap (sampled four times a second through every run): none between any two words except the loss number on the coin counter (finding 12).
- The sling at 414 with real touch events: 86 of 88 releases locked on something; the first shot of a fresh run hits the villain.
- The gong crosses and can be struck during a wave; it is not planned inside a wave's first 3.5 s or the 13 s before the boss.
- Frame times away from the gong: under 2 ms of script a frame at 1280 with 740 to 770 objects; worst single frame 48 ms once in the first run (first-use).

## Fixed on this branch

| # | Fix | Files |
|---|---|---|
| 1 | Zeppelin 20 to 12 hit points | `targets.bigger.data.ts` |
| 2 | The chain waits while nothing can be shot | `carnivalRules.ts` (`Combo.hold`), `waves/waveRules.ts` (`chainHeld`), `waves/WaveShow.ts` |
| 3 | A dark card behind the wave's intro pictures | `waves/IconRow.ts` |
| 5 | "+N" shows what the counter gained | `CarnivalHits.ts`, `waves/WaveShow.ts`, `greatgong/GreatGongDirector.ts` |
| 6 | A wave ended by the clock with nothing hit is WAVE OVER!, unpaid | `waves/waveRules.ts` (`clearWord`), `waves/WaveShow.ts` |
| 9 | A beaten boss's ring and bubble come down | `BossDefeat.ts`, `TargetMark.ts`, `splashRules.ts` (`markShown`) |

Tests: `tests/unit/carnivalQaFable.test.ts` (8). No file over 300 lines; `CarnivalScene.ts` and `CarnivalBase.ts` untouched.

## Left for a decision or a larger change

4 (lost boss), 7 and 8 (gong word and hitch), 10 (boss entrance), 11 (the sweeping shadow), 12 (losses and tally), 13 (seats and paths), 14 (progress row), 15 (banner placement), 16 (lure praise), 17 and 18.
