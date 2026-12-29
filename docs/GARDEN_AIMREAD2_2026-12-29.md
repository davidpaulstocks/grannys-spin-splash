# Garden aim read, second pass: one joined marker (2026-12-29)

Owner, with a phone screenshot: the cue showed two unrelated marks (an orange ring on the lawn, a small ring hovering above and apart); "just a small blob hovering above the crosshairs"; how do the best first-person shooters indicate distance and height?

## What the best games do (from general knowledge of the genre; not re-researched, nothing here was verified against a source)
- Shooters and golf games put the aim **in the world**, not on the screen: a reticle at the point of impact, plus a **path** that shows how it gets there (a golf shot's trajectory arc, a grenade's dotted arc in Halo, Gears and Fortnite).
- Height reads best from a **link to the ground**: a pillar or line from a ground ring up to the object (target pillars, "beam" markers, drop lines). Distance reads from the ground ring's perspective size and from dots that shrink along the path.
- The **target itself is highlighted** (an outline) when it is the one you are about to hit; others stay calm.

## The design (kill switch `AIMREAD2_ON` in `src/scenes/carnival/aimread2/aimread2.data.ts`; `?aimread2=0` in a test build; replaces the old air ring, drop-line and lawn mark when on)
One marker, always drawn together (`AimMark2.ts`, pure rules in `aim2Rules.ts`, pictures in `aim2Art.ts`):
1. **Lawn ring** at the landing depth: a big flat ellipse, perspective-scaled (depth).
2. **Column**: a tall translucent gradient rising from the lawn ring to the true aim point; its length is the height. It fades out as the aim point nears the ground.
3. **Top ring**: a bold crosshair ring at the aim point with the bomb ghost inside; fades in with height. Hidden while a creature is locked (the creature's own ring is the mark).
4. **Arc**: bold dots along the bomb's own preview arc (the same points the preview line drew, taken from `PreviewLine.show`), big by the launcher and smaller with distance, marching gently; the preview line's old small beads are off while the marker is live.
5. **Highlight**: a thick gold ring with a soft pulse on the creature(s) the aim is on; a faint thin ring on the nearest two others within 300 px of the aim point (one on `LOW_POWER`).
Heat colour (white, orange, gold at full pull) tints the whole marker as before; the power meter is untouched. Cue = result: the marker reads the planner's landing and arc, nothing is recomputed.

Hooks: one `Object.assign(aimFeed, ...)` and one early return in `PreviewLine.ts`; the swap in `attachDepthFire.ts`. Aim physics, assist and hit areas are untouched. Everything is baked pictures in pools (1 + 1 + 1 + 36 + 2 + 2 images); `LOW_POWER` has no breath or march, wider dot spacing and one faint ring.

## Seen and measured
Headless Chrome (Metal GL), Garden show, hand-driven by touch drags (414x896, 820x1180) and mouse moves (1280x720): `reports/aimread2-phone-before-after.jpg`, `aimread2-phone-states.jpg` (a 30% pull, nothing locked, a creature locked), `aimread2-tab-before-after.jpg`, `aimread2-desk-before-after.jpg`; raw frames `a2`..`a4-*`, `before-*`. Four look-and-fix rounds: the column and dots were too faint and small at first and were made bolder; the creature ring and faint rings were added.
Frame cost (`window.__carnivalPerf()` means, while pulling, one run each, headless Mac, so only roughly comparable): desktop update 1.72 ms and render 0.34 ms before, 1.64 to 1.74 and 0.31 to 0.36 after; phone 414x896 update 2.2 to 2.6 ms and render 0.43 to 0.56 before, 1.8 to 2.1 and 0.32 to 0.36 after. No change beyond noise (baked pictures in pools).

## Not verified
Touch on a real phone; whether a 7-year-old reads it unaided; the creature highlight is a baked ring, not the 3D models' own outline shader; `LOW_POWER` was not run; a ground gnome locked was not captured (the gnome bounced away from the scripted pull; the bounce is the same code path as the other locks); moving-creature highlight tracking was seen only in stills.
