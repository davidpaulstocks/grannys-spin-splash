# WP3 `tapfirst`, 30 December 2026

Package WP3 of `docs/FABLE_ASSESSMENT_2026-12-30.md` (sections 1.4, 1.5, 3.2). A finger is taught to tap first; the pull comes once, later, as the big shot.

## What it does (arm `on`, finger players only)

- **First-ever hint is a tap**: the painted hand rises under the first creature, presses it, a drop flies from the muzzle, the creature rings (`tapFrame` in `tapfirst/tapfirstRules.ts`, drawn by `SlingTeach._drawTap`). Reminders after an idle spell are taps too. The hand is the same painted picture, so `HintHand3d` (which copies it) needs no change.
- **A tap throws exactly to the tapped creature at any depth of the lawn** (`TAPFIRST.tapExactMaxDepth` 1; `TOUCHFIX.tapExactMaxDepth` 0.8 stays for the off arm). Hook: one call to `tapDepthLimit` in `touchfix/fingerTap.ts`.
- **The pull is shown once**, after 20 s in play (`pullAtMs`; counted by the lesson itself, not the session's input-gated live clock, which stops while nothing is pressed and so never reached 20 in an idle watch run), on a creature that has stood still (moved under 6 px over 500 ms; if none stands still it waits up to 8 s more, then shows anyway), as one 3.5 s cycle of the existing full-pull lesson. Never if the player has pulled (a drag of 40 px or more while down, any time), and never twice (a press during it also spends it).
- **Off arm**: exactly today's lesson (`lessonKind` returns `pull`).

## Arm, switch, marks

- Kill switch `TAPFIRST_ON` / `?tapfirst=0` (test-link builds). `TAPFIRST_DEALT` deals 50/50 via `armOf(TAPFIRST_EXPERIMENT)` (saved in the player's file) **only when the first pointer is a finger** (`fingerNow()` at first ask); a mouse is never dealt or saved and sends nothing. `?arm=tapfirst:on|off` forces it (finger only).
- Marks: `tapfirst-on|off/alive-15|30|60|180/start`, 8 names, each once a session, from `attachTapfirst` (one line in `btHook.ts`, live play time from `breakthroughSession`).
- **For WP1**: `tapfirstMarkNames()` returns the 8 names for the 115 count test; `setTapfirstSink(fn)` reroutes them through the shared helper (default `poki.measure(category, what, 'start')`). I added no names to `experimentsFactorial.test.ts`; merged before WP1 frees names the real build would name 123. Merge order of 3.3 (WP1 first) avoids it. `first/throw/<tap|pull>` and `hit15/...` belong to WP1.

## Files

New: `src/scenes/carnival/tapfirst/{tapfirst.data,tapfirstRules,tapfirstArm,tapfirstFunnel,TapfirstLesson,attachTapfirst}.ts`, `tests/unit/tapfirst.test.ts`. Hooks: `SlingTeach.ts` (lesson kind, tap drawing), `fingerTap.ts` (1 line), `btHook.ts` (2 lines), `experiments.data.ts` (def + forceable).

## Measured (headless Chrome, 414x896 and 390x844 touch events, build of this branch, a Mac)

`tools/touchfix/thumb.mjs --mode tap`, 36 taps a width (12 a band), a creature counts as hit if its own `onHit` fires within 1.7 s:

| width, arm | bottom | mid | top |
|---|---|---|---|
| 414 off (`?tapfirst=0`) | 6/12 | 8/12 | 2/12 |
| 414 on | 4/12 | 9/12 | 6/12 |
| 390 off | 7/12 | 9/12 | 4/12 |
| 390 on | 4/12 | 11/12 | 3/12 |

**The 80% target in every band is not met, by either arm.** Pooled over both widths, on vs off: bottom 8/24 vs 13/24, mid 20/24 vs 17/24, top 9/24 vs 6/24 (n is small; the differences are inside the noise). The rows show why: the Garden's gang creatures are fast and hop, so the creature the tap was led to is often hundreds of px away by the time the bomb lands (`tgAtThrow` against `tgAtLand`), and a few near-muzzle creatures fall to the old lob (`aimsAtStage`). That is the lead and the flight time, not the tap's depth rule; WP3 touches only the depth rule and the hint. Not tried here: a bigger n, or a harness that hits a standing creature.

`tools/tapfirst/first.mjs --mode tap` (a tapper, one run): first tap 0.31 s after the first playable frame, first throw 0.51 s, first hit **1.33 s** (target 2.5 s met; one run, one seed).

## Seen on screen / not seen

Seen: the tap hand under the first creature in the first 3 s, ring on the creature, `reports/wp3-tapfirst-hint-sheet.jpg`; the pull lesson (hand on the pouch, band drawn) at about 21 s, then taps again, `reports/wp3-tapfirst-pull-sheet.jpg`. Not seen: a real thumb or phone; the off arm's frames (unchanged code path); the 1280x720 mouse (the arm is off for a mouse); the marks arriving at Poki.
