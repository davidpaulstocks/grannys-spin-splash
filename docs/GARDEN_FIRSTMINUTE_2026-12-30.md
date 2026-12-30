# The first minute for a finger (2026-12-30, branch `firstminute`)

Cause: Poki's fit test (71% phones, about 1m40 average) loses players in the Garden's first wave after a few finger hits, or at the wave-1 win. Kill switch: `?firstmin=0` (test-link builds) or `FIRSTMIN_ON` in `src/scenes/carnival/firstmin/firstmin.data.ts`; every number is in that file. It all applies only to a first-ever player's first Garden (the same gate as `first10/`, once a page session), except the finger ring.

## What changed
1. **Easy first hits.** The peek lesson's creature is 1.25x bigger and now rises over the launcher (the middle) unless a bush is near the middle (a bush 20% of the way across, as before, put it at the left edge). The first three creatures of wave 1 (kinds plain, treat, baddie; steady paths sway/hover/drift/orbit/bounce) are placed in the middle third, low in the allowed zone (never nearer than the depth floor: the lanes' own bottom), 1.3x bigger and slow (`friendlyFor` in `firstmin/friendly.ts`, one hook in `TargetField.spawn`). The wave holds back 3 s, not 4.5 s, while the first creature is alone. The touchfix assists are untouched and still on (hit circle never under a finger, tap snap, shorter pull).
2. **First hit pays.** The session's first splash gets a gold ring, 7 coins, a short hit-stop and a rising chord (`firstHitPop`, hooked in `feelPop`); a lesson's own cheer is not doubled. The first chain already pays "x2" stamps and coins (`first10/`), unchanged.
3. **Wave-1 win flows into wave 2.** The opening's payoff (villain swoop, two bangs, FREE THE BAND) is `PAYOFF_FAST`: wave 2 is released at once, the whole beat is 1.0 s, and the breather after wave 1 is 150 ms. The first padlock waits at most 250 ms for a quiet stage (`firstLockWaitMs` in `moments/busyBudget.ts`), so it pops, with its coin burst, inside the beat. No card, nothing to dismiss.
4. **Opening to first throw.** Nothing to remove: the first-ever launch has no start button, no count-in and no menu; play is live on the scene's first frame (`mode: play`, wave 1 running at 0.03 s) and the villain's gag at frame 0 is non-blocking. Page load to playable was 2.3 s in a production build served locally; on a phone it is the 6 MB download, which this branch does not touch.
5. **Finger ring.** Under a finger the landing mark on the lawn (`LandingMark`, and the older `LawnRing`) is drawn at 0.7 the size and 0.62 the opacity (`fingerMark.ts`); a mouse is unchanged.

## Measured (headless Chrome, 414x896 touch, scripted tapper that starts 2.5 s in, 14 css px of noise, 25 px below the aim; `tools/firstmin/timeline.mjs`)
| | before (`?firstmin=0`) | after |
|---|---|---|
| Playable to first throw | 0.5 s (a tapper's) | same |
| First hit | 3.5 s page time (0.8 s into the run) | same: the duck is the first thing hit either way, the tapper never misses it |
| Wave-1 clear to wave 2 running | 2.9, 2.9, 2.8 s | 1.3, 1.3, 1.5 s (three runs, final build) |
| First padlock after the clear | +0.85 s, sometimes after wave 2 began | +0.85 to 0.95 s, always inside the beat |

The tapper is idealised, so it does not show the first-hit gain; the gain is in where the first creatures are (see `reports/firstmin-after-sheet.jpg`, `firstmin-before-sheet.jpg`: the duck over the launcher, three larger central creatures) and cannot be shown without real fingers. `tools/touchfix/thumb.mjs` still runs (checked with 6 trials; the bottom band is skipped by design). Ring: `reports/firstmin-ring-compare.jpg` (not the same moment on both sides).

## Checks
tsc, eslint src tests, vitest (new `tests/unit/firstmin.test.ts`; `openingVillain.test.ts` line for the shorter lock wait updated), file-length test. No funnel name added. Nothing new drawn per frame; LOW_POWER no heavier.

## Not verified
A real phone or finger; whether 3 s hold, 1.3x size and slow pace are enough for a young child; sound; the wave-1 clear is still reached 11 to 20 s in depending on the player; a first-ever player on the 3D arm vs 2D (checked on the 3D link only); bounce creatures placed low may still hop up out of the middle.
