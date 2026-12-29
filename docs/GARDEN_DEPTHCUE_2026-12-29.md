# Garden depth cue (2026-12-29)

Owner: the blue horizontal depth bar was "confusing and distracting. Unsure what the purpose is" and "there has to be a better execution". The aim: see the depth move as the sling is pulled back and forth, understandable by a 7 year old with no words.

## What it is (kill switch `DEPTHCUE_ON` in `src/scenes/carnival/depthcue/depthcue.data.ts`; `?depthcue=0` in a test build; only while depth firing is live)
- **A landing mark on the lawn** (`LandingMark.ts`, replaces the faint puddle ring; art baked once in `markArt.ts`): a bold painted splash target (white rim with a crown of droplets, a wash, an inner target ring and bullseye). It is at the one landing the planner computed (`DepthFire.bend` -> `landingOf` -> `lawnY(u)`, the same point the shadow and the bolt use), follows the finger every frame, and is smaller the deeper it lies (100% to 60% of its size from the play line to the back of the lawn). The inner ring closes in as the pull deepens; at a full pull the mark turns gold and the ring beats. When a creature is locked the mark turns warm orange with a glow, on the ground under it. It exists only while a landing is planned, swells and fades in 170 ms on release, and is drawn over the leaf cover (never hidden by a bush).
- **The bomb ghost** (`ghost.ts`, hook in `PreviewLine.ts`): the dotted arc (already bent to the real flight arc) now ends in a small ghost of the bomb, scaled by depth and gold when it reaches something, instead of the little crosshair on the fence that looked like a target. A creature lock keeps its own brackets and bomb.
- The blue bar (`DepthLine`) is no longer used.

## Seen (headless Chrome, hand-stepped, 414x896 touch drags and 1280x720 mouse; sound off)
- `reports/depthcue-phone-25-50-75-100.jpg`: pulls of 25/50/75/100% of the full pull. The mark's lawn y is 572, 453, 310, 282 (logical) and its half width 83, 68, 50, 46; it is gold at 100%.
- `reports/depthcue-phone-creatures.jpg`: with creatures on (second frame: the mark turns orange under a locked bird, brackets on the bird).
- `reports/depthcue-desktop.jpg`: 1280x720 mouse.
- `reports/depthcue-release-and-killswitch.jpg`: left, 6 frames after release (swelling and fading, gone after 20 frames); right, `?depthcue=0` (the old ring and reticle).

## Not verified
Real phone and touch feel; sound; whether a 7 year old reads it without help (no player saw it); the pull sensitivity itself (a pull reaches the back of the lawn at about 75% of the full pull, unchanged here); the first three shots' forgiving floor (`forgivingFullAt` 0.55) still saturates light pulls, not touched; `CTL.smoothMs` finger smoothing gives a few ms of lag, not touched. The mark is a cue only: no aim, hit or economy code changed. Frame cost was not measured (four baked pictures, no per-frame drawing).
