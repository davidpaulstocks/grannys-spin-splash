# Garden: finger pull sensitivity and a deeper lawn (2026-12-29)

From the owner's son's iPad playtest (sideways and upright; video `IMG_0345.mp4`): the pull meter hit full for tiny drags, and the Garden felt shallow. Built by Claude; not tried on a real iPad or phone, no sound, not played by the owner.

## 1. Finger pull: why it flicked to full

`TOUCH_TRAVEL_SCALE` 1.9 does apply to a finger on a sideways tablet (`pullLimits(..., touch)`, `_fire.touch = p.wasTouch`), so the nominal full pull is 0.36 x 1.9 of the shorter side (492 px of 720). But the **finger's room below its press** then cut it down: `edgeLimits` (sideways, no bottom band) and `safePull` (upright, 64 px band) shorten the full pull to the glass left under the press. A child presses on the launcher (the video shows thumbs on the Granny at the bottom), so the full pull was 86 to 96 px: 6 to 13% of the screen height, whatever the 1.9. That is the flick.

Other paths checked, none the cause: the mouse `point` scheme never takes a finger (`pressBeginsSling(wasTouch)` sends every touch to the sling, `throwsOnPress` is false for touch); the first three shots' forgiving floor is 0.12 and no early full (`forgivingFullAt` 1); `tapLob` for a press that did not become a pull is a lob.

**Change** (`bottomsafe/touchRoom.ts`, `TOUCH_ROOM` in `pullfeel.data.ts`, kill with `on: false`; `?pullfeel=0` removes the whole feel): for a finger the full pull is at least 0.18 of the shorter side but never more than 1.6x the room the press has, and a pull short of full is eased, power = share ^ 1.3. A press with room for the whole pull is unchanged.

| view (logical) | press | full pull before | after | travel px for 25/50/75/100% power, before | after | power at the glass edge, after |
|---|---|---|---|---|---|---|
| 1280x720 (also a 1024x768 iPad: same 16:9 box with bars) | on the launcher (y 620) | 96 px (0.13 h) | 130 px (0.18 h) | 40/59/77/96 | 59/85/108/130 | 0.55 |
| same | mid screen | 350 (0.49 h) | 350 | 104/186/268/350 | 135/214/285/350 | 1.00 |
| 414x896 upright (720x1557) | on the launcher (h-150) | 86 (0.06 h) | 130 (0.08 h) | 38/54/70/86 | 59/85/108/130 | 0.51 |
| same | mid screen | 492 (0.32 h) | 492 | 139/257/375/492 | 139/257/375/492 | 1.00 |
| 820x1180 upright (886x1280) | on the launcher | 86 (0.07 h) | 138 (0.11 h) | 41/56/71/86 | 77/110/140/138* | ~0.6 |
| same | mid screen | 576 (0.45 h) | 576 | 164/301/439/576 | 216/349/467/576 | 1.00 |

(*the cap by room makes the last step the full pull; table is from `tests/unit/touchRoom.test.ts` rules.)

**The honest limit:** from a thumb on the launcher there is only 90 to 140 px of glass below, so "the lower two thirds of the screen" cannot be travelled from there. A deliberate full pull needs a press higher up (mid screen gives 350 px sideways, 492 upright); from the launcher a pull now tops out at about half to 0.6 power, so a flick no longer means full. Follow-up to consider: lift the touch pivot, or anchor a finger's pull at a fixed high origin with a visible "pull here" lane.

## 2. A deeper Garden (kill switch `DEEPGARDEN_ON`, `?deepgarden=0`)

All numbers are in `src/r3d/diorama/deepGarden.data.ts`; `diorama.data.ts` reads them once, so every feature that reads the diorama's data follows. The stage camera is an off-axis frustum fitted exactly to the play plane, so perspective strength comes from depth shares: the eye's height (horizon on the screen), where the fence stands and how far everything behind the plane is pushed.

- Eye higher (wide .34 to .42, tall .30 to .38): the horizon climbs, the same lawn fills more of the screen.
- Fence set back (z -0.7 to -1.6 wide, -0.62 to -1.65 tall) and drawn shorter (seen height .42 to .30, .27 to .20): the lawn is about twice as long, the mowing stripes converge harder (ground rows scale with the distance).
- Everything behind the plane pushed back x1.9 (`deepenPlaces`, seen size and side kept): bushes, crown, planters, flowers now stand in distinct depth planes: foreground tufts and blades at the screen's foot (two new small flowers, `extra`, dropped on slow devices), mid planters and flowers, far bushes and fence.
- Aerial perspective: haze at the fence .10 to .20, behind it .26 to .42 (the existing baked vertex haze, no post-processing); the eye slides a little more (.11 to .13) for parallax; a far creature draws 0.72 against 0.84 of its play-line size.
- **One source for the lawn**: `LAWN.stage` constants are not used for the stage any more; `lawnShares` (`src/r3d/diorama/lawnShares.ts`) reads the fence's foot from the same `Stage` the diorama builds and the strike as a share of the fence's height, and `attachDepthFire.placeNow` feeds that to the landing mark, ring, meter rows and aim lines. `LAWN.painted` and the off switch are unchanged.
- Draw calls and triangles are unchanged in kind (2 extra flats, 4 more ground rows); LOW_POWER keeps leaving `extra` flats out.

Note on the pictures: the capture script's pull for a 'full' mark is 0.36 of the short side in CSS px, which is no longer a full pull on a finger (that is the point of part 1), so the ring sits short of the fence there.

Not done: a baked depth-of-field blur on the far plane (the haze already desaturates it), a larger sky (the fence now reaches the top of the view on a phone).

## Checks
tsc, eslint on the touched folders, vitest (6,200+ pass; new `tests/unit/touchRoom.test.ts`, `deepGarden.test.ts`; `diorama.test.ts`'s fence-foot bound loosened from 0.2 h to 0.3 h), 300-line check. Before/after pictures: `reports/garden-deep-{desk,phone,tablet}-before-after.jpg` (left old, right new).
