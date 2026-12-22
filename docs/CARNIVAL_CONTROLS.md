# Carnival controls (2026-12-22)

Owner report (phone, upright): "I can't hit the two things at the bottom", then "before we had it as a control where you aimed from the gun... try different versions... the first controls need to be perfect and fun".

## The bug

The lit cage's aim assist (`cageAssist`, reach 180 px from the cage's edge, 140 in the finale) turned any press near the cage ALL the way onto it and sent the bolt over everything else. The egg, the dust sheet and the fuses stand at the foot of the wall, inside that reach, so a tap on them became a shot at the cage. The creature assist (`assistedAim`) also knew only creatures, so a tap on a prop beside a creature was dragged toward the creature and the bolt homed to it in flight. Reproduced with real mouse events: before, 0 hits on all four props in the cage phase; after, hits on all four (`tests/unit/carnivalControls.test.ts`, "root cause"). Fixes: props and the Gong are `fixed` assist entries (a press on one stays on it, no homing or ricochet, never given to the cage), a press inside any creature, prop or the Gong is never taken by the cage, the egg's hit circle is 70 px (all props at least 96 px across), and the props draw above the blaster's rig (`PROP_DEPTH` 42, rig 40).

## Research (what the best aimers teach), principles applied

1. Angry Birds: dragging BACK keeps the finger off the target, and release is the commit: a mistake costs nothing until you let go (sling, flick).
2. A trajectory preview is the whole skill ramp: show the line and where it ends, and the first bounce, so the player learns by looking (Angry Birds, Peggle's guide line, Pocket Tanks).
3. Pull length is power, with a hard cap and a visible limit ring: no guessing how far is far enough.
4. A short pull cancels with no penalty (Angry Birds, Golf Clash): the player may change their mind.
5. Make the first shots impossible to miss: full assist, a wide power window, the guaranteed first hit (every scheme keeps it).
6. Aim sticks (Brawl Stars, Archero) free the thumb from the target but cost a thumb for FIRE; they suit long holds, not single shots. Here they match the old barrel view the owner liked.
7. Fruit Ninja: a swipe is satisfying when every touch does something visible; in a flick, the dotted line shows what a release will do while the finger is down.
8. Hit areas bigger than the picture; the assist bends the shot, never the picture (all schemes use the same assist, by point or by line).
9. One gesture teaches itself: the hint hand shows exactly that gesture (a press, a pull back, a thumb on the stick).
10. Never let a control swallow what is under it: a press on a prop or creature is theirs, not the cage's.
11. Power is something to see, not read: the pouch grows, tints gold at full pull, and the burst fans from 1 to 3 bolts.
12. Keep the loop fast: a new pull can start at once; a plain tap still works for the first three shots so a new player is never stuck.

## The four schemes (`src/scenes/carnival/controls/`)

Switch live in a test build with the small round arrow at the screen's left edge (it names the scheme and remembers the pick in sessionStorage), or `?ctl=sling|flick|stick|tap`. A normal build has no link and no button.

- **sling** (default on a touch device): press anywhere, drag back, release. The rig turns the opposite way, a dotted line shows the shot and where it ends (gold if it reaches something, with its first ricochet), a rubber band and pouch stretch behind the muzzle, power is the pull (38 px dead zone, 190 px full): 1 to 3 bolts, bigger when strong. Works with a mouse as click-drag. The first three shots: full assist, a wider reach, a power floor of 0.55 and full power at 55% of a pull, and a plain tap fires at the tap.
- **flick**: touch the wall, slide under a dotted preview, release fires at that point (assist as the tap's).
- **stick**: the old barrel-view scheme: a floating thumb stick on the left moves a crosshair (as `AimDial`), a big FIRE button on the right (hold streams, tap blasts); a touch elsewhere blasts at the crosshair. A mouse falls back to tap.
- **tap** (default on a mouse): the previous scheme, a press or drag is the aim point and the stream follows.

All four: use the rig muzzle, the guaranteed first-shot hit, the sling/flick line assist (`assistLine`, `cagePull`) or the tap assist, boss, cage spray (finale checked in each), gong, rails and props. Tempo counts a release as the press for sling and flick (`ctlrelease`); idle counts any pointer-down.

## Recommendation and what to measure

Default sling on touch: it is the only scheme where the finger leaves the screen's view, where the aim is shown before it is committed, and where the gesture says "from the gun" as the owner asked. Its cost is shots per second (about 1 a second against 4 or more for a stream); the burst at full pull and the instant re-pull answer that, but watch it. Measure per scheme: time to first hit, hits per press or release, misses, shots per minute, cancelled pulls (short releases), and whether a player with a cancelled pull tries again within 3 s. If sling's shots per minute fall under half of tap's, make flick the touch default.

## Lock-on (2026-12-22)

Owner: "like locking on to an enemy like a fighter pilot... aim more at the CENTRE of the enemy, even with the big enemy." The screenshot that prompted it (a gold ring above a bunny's head) was from a build before the review1 aim fix; measured on current code, every one of 17 creature kinds (flyers, critters, bouncers, a ghost, a dasher) is locked 7 of 7 times by a pull aimed at or beside it and the preview ends exactly on the aim point (0.0 px): the body's centre led for its motion. The art's opaque bounding box is centred on the picture's origin for all 27 kinds that could be spawned, so "centre" is the box centre (the mass centroid of a few, e.g. the dodgem, sits up to 0.18 of its size lower; not used).

- **Where it lives:** `controls/lock/` (`lockRules.ts` pure and unit-tested in `tests/unit/carnivalLock.test.ts`, `LockOn.ts` the view, `lockArt.ts` baked pictures, `lockRegistry.ts` who is locked). `PreviewLine` owns a `LockOn` and takes the `locks` of the plan (`planLaunch(...).locks`, `lockSet`, `lockForPoint`), so the sling, the mouse, flick and stick all get it; `fired()` is called on release.
- **What a player sees:** four gold corner brackets start 2.1 times wide round the creature and close in 150 ms with a small over-close then settle (the clack); a dashed ring turns inside them; the dotted arc ends on the centre with a small bomb (no ring); the creature gives a small pop and a quiet tick plays (`audioOrchestra.tick`). A lock handed to another creature waits 60 ms (no flicker), then the brackets slide across in 160 ms. A lock lost is held 120 ms before it lets go; a landing already locked is kept 22 px further out (`CTL.snapKeepExtraPx`, `keepId` in `snapLanding`). Moving creatures keep their brackets (they follow the body the player sees); a lead of 44 px or more shows a small chevron ahead. A fan of bombs locks up to three. On release the brackets flash white and fade over 220 ms. No lock: a smaller, thinner plain ring.
- **The boss:** aimed at its weak point (the painted ring), with larger brackets (`body` of the assist entry). A creature's grumpy ring steps back (fades, grows) while it is locked (`TargetMark`).
- **Cost:** pooled (three sets of four corners, a ring and a chevron), baked textures, no tweens; on `LOW_POWER` the ring does not turn or pulse.
- Checked in the browser at 414x896 (sling) and 1280x720 (mouse), sound off, hand-stepped; frame sheets `reports/lock1-*.jpg`. Not tried by touch on a phone, not heard (the tick is the countdown tick), not played by the owner.
