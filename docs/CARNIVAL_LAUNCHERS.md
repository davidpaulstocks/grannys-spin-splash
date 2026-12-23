# Carnival launchers (2026-12-22)

The owner's decision: the 78 live blasters (80 on the original plan; the Drip Pistol and Garden Hose are retired) stay the progression spine, and the sling fires ANY blaster, each as a different launcher. The bomb is the blaster's own ammo, a drawn kit thing (fish, ghost, football, pin ...) in its colours, and it still bursts into a watery splat in the blaster's colour (`water/`).

## Code (`src/scenes/carnival/launchers/`)

- `launcher.data.ts`: the eight `ARCHETYPES`, `LAUNCHER_BY_GUN` (every blaster id), `STAGE_BY_RARITY_RANK`, `GROWTH`.
- `launcherRules.ts` (pure): `launcherFor(blaster)` (archetype grown by stage and POWER), `drawnPower`, `fanOffsets`/`fanLandings`, `burstCount`, `inRadius` (splash), `hopTarget` (bounce).
- `planLaunch.ts`: reshapes the sling's shot plan: a fan's extra rings, a bounce's hop, a piercer's long line, the splash/puddle radius on the end ring.
- `LauncherFx.ts`: splash (hits the targets around a landing), puddle (hits what stands in it every 0.45 s), camera thump (not on `LOW_POWER`).
- `boltSetup.ts` (traits on the bolt), `flightSteer.ts` (homing and hop, moved out of `CarnivalFire`), `ammo.data.ts` / `ammoArt.ts` (the drawn thing, baked once), `FanRings.ts`.
- `controls/pullMap.ts`: the screen-relative pull and the angle curve (below).

## The eight launchers

| id      | feel                                               | what it does                                                                          |
| ------- | -------------------------------------------------- | ------------------------------------------------------------------------------------- |
| bomb    | quick light pull (0.8x), fast, small               | one bomb; from stage 2 a small burst, stage 3 twin bombs                              |
| lobber  | long heavy pull (1.15x), 550 ms to draw, slow, big | splash radius 105 and a thump                                                         |
| triple  | normal                                             | three bombs in a fan, three rings; stage 2 five bombs                                 |
| bouncer | normal                                             | hops off the floor or the first target to the next; 1 hop, 2 at stage 1, 3 at stage 3 |
| piercer | fast, 200 ms draw                                  | passes through every target on the line to the end ring                               |
| puddle  | normal                                             | leaves a 2 s soaking puddle (radius 80) that keeps hitting; longer and wider by stage |
| rapid   | light (0.9x), small bombs                          | a burst of 3 bombs 95 ms apart to the same ring; +1 bomb a stage                      |
| wide    | heavy (1.05x), 350 ms draw                         | splash radius 165                                                                     |

Stage (0 to 3) comes from rarity (common/rare 0, epic/legendary 1, mythic/fabled 2, cosmic and up 3); splash and puddle radii also grow with the POWER rating (+6% a tenfold, capped at 1.4x and 260 px). A higher blaster gets more bombs, more hops, a longer puddle, a splash on a plain bomb: stronger in kind, not only in size. The coin boost, `blasterNeed` and prices are untouched.

## The table

The first twelve (the early buying loop) are, in order: bomb, rapid, triple, puddle, bouncer, lobber, wide, piercer, bouncer, puddle, rapid, triple (Shark Soaker to Turbo Tornado), so no two neighbours match and the first eight are all different. The rest follow the blaster's nature (tridents are triples, cannons are lobbers, lances and rockets pierce, surf and saucers are wide). `launchers.test.ts` checks every ladder blaster has a launcher and ammo.

## Aiming (unchanged in spirit, now phone-friendly)

- Full power is 43% of the view's shorter side (`CTL.pullFullFrac`; 178 css px on a 414 px phone), scaled by the launcher's `pullScale`. The dead drag is 5%.
- Range is `lo + (max - lo) * power^curve`, curve 1.8 by default (gentle in the first half: half a pull lands about a third of the way).
- Angle (`shapedAngle`): sideways offset beyond a 6% dead zone, raised to 1.5, times 74 degrees: 10 css px = 0 degrees, 40 = 5.5, 80 = 20, 130 = 45, 178 = 74.5 on a 414 px phone. The finger point is also smoothed (45 ms).
- The release uses the pull last drawn, and the ring(s) are computed by the same `planLaunch` the release uses, so the bombs land on the rings (fan: same distance, each at its own angle; piercer: the long end ring; bouncer: the hop point; lobber/wide/puddle: the ring is as wide as the splash or puddle). A launcher's `drawMs` never blocks a shot: a quick pull fires at once at up to 35% power and the ring shows the capped power as you hold.

## Adding a launcher

1. Add its id to `LauncherId` and an `Archetype` row in `ARCHETYPES`.
2. Point blasters at it in `LAUNCHER_BY_GUN`; add stage growth in `launcherFor` if it has any.
3. If it needs new behaviour, set a trait in `boltSetup.ts` and act on it in `CarnivalFire._fly` or `LauncherFx`; show it in `planLaunch.ts` so the preview matches.
4. Add a case to `tests/unit/launchers.test.ts`.

## Not done / not checked

Only the sling uses fans and bursts (tap, flick and stick fire single bombs but still get speed, splash, puddle, bounce and ammo). Not tried by touch or on a real phone, no sound, not played by the owner; the balance bot does not model splash, puddle or fans, so stars and `blasterNeed` are as before. The bouncer's hop preview and the piercer's long line are covered by unit tests and code, not seen on screen.

## The sling you can see (2026-12-22, branch `sling-feel`)

Owner: "As you charge up we want to see it happening, then a satisfying launch." All of it is drawn in code over the one painted picture of each launcher; no draw or release frames were painted.

- **Where the band is tied:** `tools/launcher-forks.py` finds the two fork or bow tips of every picture (the top-left-most and top-right-most points of its largest piece, above the hands) and writes `rig/launcherForks.data.ts`; it also re-centres the muzzle of `launcherArt.data.ts` between the tips when they stand well apart (`--sheet out.jpg` saves a marked contact sheet). `BarrelRig.forks()` gives them on screen and `FireHost.forks` hands them to the sling; a blaster with none marked gets the band beside its muzzle, as before.
- **The pull** (`controls/SlingBand.ts`, pure rules in `rig/slingFeelRules.ts`, tests in `tests/unit/slingFeel.test.ts`): two rubber bands from the ties to a leather pouch that travels back behind the muzzle with the pull (190 px, less on a short wide screen so the balloon never leaves it: `pouchTravel`); the bands thin as they stretch (`bandThin`) and turn from orange to red and tremble with the strain (`tension`, from 55% power); the water balloon in the pouch is the blaster's colour, swells from 1.15 to 1.95 of the bomb and wobbles; four gold strain marks flicker behind it; at full power (`isReady`, 97%) a gold ring breathes out of it over a soft glow. The launcher sinks, widens and is drawn back (`launcherPose`: eased, so a short pull already shows; 45% as far sideways, where the rig stands low) and shivers near full.
- **The release:** the band whips past its rest line and wobbles out (`snapBack`: 105 ms period, about three swings in 420 ms); the launcher lunges forward, taller, and settles (`releaseKick`); a streak in the blaster's colour follows the bomb for 150 ms; the muzzle throws a small burst of the blaster's water forward; the camera gets a small knock (not on `LOW_POWER`).
- **Sound** (`SFX.ts`, synthesised, no files): a short creak each time the pull passes a step (`creakIndex`, eight rising steps), two quick notes at full power, a falling twang on release, louder for a harder pull.
- **A mouse click** (`point`, the mouse default) throws with no pull, so `SlingControl.twang` still whips the band, splashes the muzzle and twangs.
- **Seen** hand-stepped in the browser pane with real mouse events on the canvas, at 414x896 and 1280x720, for seven launchers (frame strips `reports/sling-feel-*.jpg`: rest, 25%, 60%, 100%, held, release, +50 to +833 ms). **Not checked:** touch, a real phone, any sound. **Known:** the painted band and balloon of each picture stay where they were painted while the drawn ones move; several crossbow pictures still have white between bow and string (the cutter did not open enclosed white); a single-arm launcher (the trebuchets) has its two ties close together, so its band reads as one cord.

## Launchers painted in three frames (2026-12-22 and 23)

The owner found the single pictures cheap: their painted band and balloon stay pinned back while the player pulls. A launcher in `rig/launcherStates.data.ts` is instead three frames with no band and no balloon, `<id>_a` empty at rest, `<id>_b` drawn to full tension, `<id>_c` just released (`public/sprites/rig/launchers/`, under 35 KB each, fetched only for the launcher in hand by `rig/LauncherFrames.ts`); the band, pouch and balloon are always the drawn ones, tied to each frame's own tips (`rig/launcherStateForks.data.ts`). A launcher not listed keeps its one picture.

**How they are made.** Each frame sheet is a Gemini edit (Images mode, gemini.google.com) of an original six-launcher sheet, `_art_inbox/launchers/sheet-NN.jpeg` (3 by 2 on white, the ids in `sheets.json`), saved as `states/sheet-NN-a|b|c.jpeg`, then cut by `python3 tools/cut-launcher-states.py --only <ids> --sheet review.jpg` (look at the review sheet and its `-dark` and `-grey` twins every time). One conversation a sheet: attach the original sheet, then three short prompts in turn, each editing the picture before it:

- A: "Edit this picture: remove every rubber band, elastic, sling cord, leather pouch and water balloon from all six toy launchers, so each one is empty and unloaded. Keep all decorations, including (the sheet's ropes, nets, tentacles, steam ...). Keep everything else exactly the same: same hands, same launchers, same colours, same positions, white background."
- B: "Edit this picture: every launcher is now flexed under full tension, ready to fire. Slingshot prongs bend inward, bow limbs and wings bend back, springs are squeezed tight, throwing arms are cocked back and low. Keep every part, point and decoration (...). No motion lines. Do not add any rubber band, string or balloon between the tips: the bows have no string. Keep hands, positions, colours and white background exactly the same."
- C: "Edit this picture: each launcher has just fired. Only its prongs, bow limbs, wings or throwing arm move: they have sprung forward and wide open, past where they rest. Add a few small motion lines beside them. Keep everything else exactly as it is: decorations (...), hands, colours, positions, white background. Do not draw any rubber band, string between the tips or balloon." When it was refused once, "Edit this picture: each toy has just let go. Its prongs and arms spring wide open, with a few small motion lines beside them. Keep everything else the same. No strings or balloons." worked.

**What goes wrong, and the fix.** B and C often draw a bowstring or cords anyway: a follow-up edit "erase every string, cord and thin line that runs between the launcher tips or across the launchers ..." removes them (for an earlier frame, start a new chat with that frame attached). A drops decorations that look like cords (a lasso, a cocktail umbrella, net-like parts) unless the prompt names them, and keeps band-like decorations (the aurora ribbons) unless told to remove them; a frame that loses or gains a part (the Knight's Lance tip, the Sandstorm horn, the Goal Getter's nets joined) is redone or edited back. Chrome allows one automatic download a tab, so each picture is downloaded from a freshly opened tab on its conversation (the image's More options, Download). The cutter's `tools/launcher-state-fixes.json` names what its rules miss: `open` points and `area` boxes for paper inside springs, nets and swirls, `ties` where the tips found are wrong (`"top"` for a catapult cup or a one-piece launcher, four numbers or one set a frame for bows), `looked` once its second opinion has been read.

**More that went wrong on sheets 12 and 13, and the fix.** Erasing a bow's strings can also straighten its bent limbs: ask for both at once ("erase only the thin strings ... Keep the bow limbs bent exactly as they are now"). The B prompt's "springs are squeezed tight" made Gemini invent springs and arms (a coil round the Tea Kettle, wooden arms on the Strike Popper); they were edited out by name. Twice Gemini returned the empty sheet unchanged when asked for B; a new chat with the empty sheet attached and one sentence for each launcher ("the traffic light slingshot's two prongs curve inward ...") worked. When one launcher of a frame comes out wrong, redraw it alone (a new chat with that frame attached, "change only the ... (bottom middle)") and paste its cell, a third of the sheet's width by half its height, into the frame sheet; check first that nothing in the new picture crosses the cell's edge. The tip finder picks the highest or outermost point, so it chose the kettle's spout and handle, the hot rod's flames, OMEGA SOAKER's wing tips and a cloud beside the Summit Storm; those ties were measured and set by hand. OMEGA SOAKER's pale glow is kept as an opaque cream cloud behind the fork, as in its single picture.

**Status (2026-12-23, branches `lf2` and `lf3`).** All 78 launchers have frames (sheets 1 to 13 of `sheets.json`). Seen: every frame on dark and grey (`reports/lf2-frames-dark.jpg`, `-grey.jpg` for sheets 5 to 11, `reports/lf3-frames-dark.jpg`, `-grey.jpg` for sheets 12 and 13), and a real mouse pull and release, hand-stepped in headless Chrome at 414x896 and 1280x720, for the Banana Blaster, Knight's Lance, Wind-Up Zapper and Goal Getter (`reports/lf2-*`) and the Tea Kettle Torrent, Hot Rod Hose, Summit Storm, OMEGA SOAKER and Macaron Blaster (`reports/lf3-*`). Not seen by the owner, not tried by touch.

## The new art in play (2026-12-23, branch `lwire`)

A launcher in `launchers/art/newArt.data.ts` (`NEW_LAUNCHER_ART`, generated by `tools/launcherkit/cut.py` for the ids in `passed.json`) wears its own new pictures everywhere, with no code change per launcher; every other launcher keeps the old ones exactly (`tests/unit/oldLaunchersUnchanged.test.ts`).

- **Catalogue:** `artReady` is true exactly for those ids (`hasNewArt`); `paintingIdOf` gives the painting shown in play (its own once ready, else the borrowed `artId`). Keys and paths: `launcherRigKey/Path` (`launcher_rig_<id>_a|b|c`, `sprites/launchers/rig/`), `launcherCardKey/Path`, `launcherHeroKey/Path`, `launcherAmmoKey/Path`.
- **Rig** (`rig/rigSpec.ts`, asked by `show/rig/BarrelRig.ts`; `rigArtFor` now lives in `show/rig/rigArt.ts`): the new frames placed by `top`, at the scale class's height (`rigHeightFor`), never sunk more than `HIDE_MAX` (0.2) of its height below the bottom edge (sideways the hands used to vanish); the pull squashes and widens a painted-in-frames picture a quarter as much (`PAINTED_POSE`, `launchers/art/newArtLook.data.ts`). With `ties` the coded band is tied there and the shot leaves from the rest `seat`; with `ties: null` there is no band or pouch: the shot sits in the cup at the seat blended between the frames' `seats`, grows with the pull (sized with the rig, `SEATED_REF_PX`) and the ready ring, strain marks and streak play there (`BandTies.seat` in `controls/SlingBand.ts`).
- **Projectile** (`projlook/paintedAmmo.ts`, `BoltLook`, `pouchLook`): the painted picture in flight (turned to its heading, `PAINTED_WOBBLE` of the jelly wobble) and in the pouch or cup, sized to span what the baked body of its shape spans (`paintedTexR`); the baked bomb while it loads.
- **Collectible** (`launchers/art/showcase.ts`, `showcaseLoad.ts`): the card in the Line-Up's row, the won-launcher moment and the gold bar; the hero picture in the Line-Up's panel; today's side picture while they load.
- **Loading:** start-up adds only the launcher in hand's projectile (its frames come with the rig); the next launchers' frames, projectile and card come with `fetchPrizeArt`. `tools/initial-art.json` `launchers` names the first launcher, whose new rig frames and projectile `npm run budget` counts.
- **Giants:** a `granny` point (fixes.json) on an S5 or S6 launcher stands the chosen granny's back picture there, `SCALE_CLASSES[n].tinyGranny` of its height (`rig/TinyGranny.ts`).
- **Kit data shape:** each entry now has `seats` (one a frame; `seat` is frame a's) and an optional `granny`.

Seen hand-stepped in headless Chrome at 414x896 and 1280x720 with the sound off (`reports/lwire-*.jpg`). Not tried by touch, on a phone or by the owner.
