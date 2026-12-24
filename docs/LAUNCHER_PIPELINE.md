# The launcher art pipeline, version 2 (2026-12-23)

How every one of the ninety launchers is designed, painted, cut and judged. It replaces the sheet-of-six method of `docs/GATE6_REVIEW.md` and section 7.4 of `docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md` wherever they differ. Painters, cutters and reviewers follow this file; they do not redesign.

## Why version 1 failed (the root cause)

The owner, on the gate-six sheet (2026-12-23): The Squirter is one thing on its card and another on its rig; the Slime Slinger "looks like two totally different contraptions" and "the logic of how it works is unclear"; bands should be drawn in code, never painted into the views that work.

What went wrong, in order of weight:

1. **The card and the rig were painted independently.** The rig sheet was a fresh generation of six objects with the whole card sheet attached. Six objects share one reference, so each was imagined again from a new side.
2. **A second reference pulled the shapes away.** The old rear-view rigs were attached "for the viewing angle" and their shapes leaked in (The Squirter's horseshoe).
3. **No launcher had a written design.** The prompt said "a wrist rocket with a tank"; where the tank sits, what stores the energy and what holds the shot were left to each generation, so each generation answered differently.
4. **Cells were mixed from different variants** with no check against the card.
5. **Nothing compared the views.** The review looked at each picture alone, never at one launcher's pictures side by side.

## The rules

1. **One launcher, one object.** Every view of a launcher (card, reveal picture, rig frames a, b and c, parts) is recognisably the same physical object: the same parts in the same places, the same colours, the same proportions.
2. **The rig never contains a band, string, rope, pouch or projectile.** The game draws those (`src/scenes/carnival/controls/SlingBand.ts`, `rig/bandArt.ts`), so they stretch and fly.
3. **The card may be loaded** (bands, pouch, shot in place) because it is a still picture, but only as the same object as the rig: bands are **thick orange rubber**, the pouch is **brown leather**, and they are tied to the same tips the game ties them to. A launcher with no band in play (spring, pump, catapult, cannon, trebuchet, colossus) has none on its card either: its shot sits in its cup, nozzle or muzzle.
4. **Every launcher is a pull-back-and-release machine a child can explain**: one part that stores the energy (fork, limbs, spring, plunger, arm), one place that holds the shot (pouch, rail, cup, nozzle, muzzle), one forward direction. **Never a toy gun: no trigger, no pistol grip, no gun stock.**
5. **A launcher is designed in words before it is painted.** Its row in `tools/launcherkit/specs.json` says what it is made of and how it works; the same words go into the prompt of every view. The painter does not invent.
6. **The rig is painted from the approved card**, one launcher a picture, with that card as the only picture of the object. Frames b and c are edits of frame a. Nothing is painted "fresh".
7. **No launcher ships without passing the identity gate** (below).

## The machine grammar: how each engine works

The pull is always toward the player (down the screen in play); the shot always leaves forward (up the screen).

| Engine      | Stores the energy                                                | Holds the shot                                | What a child says                                     | What moves in frames b and c                                                           |
| ----------- | ---------------------------------------------------------------- | --------------------------------------------- | ----------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `sling`     | a Y-fork's two prongs and two rubber bands                       | a leather pouch                               | "pull the pouch back and let go"                      | b: prongs bend inward; c: prongs sprung outward                                        |
| `wrist`     | a Y-fork with a wrist brace, double bands                        | a leather pouch                               | the same, braced on her arm                           | as sling                                                                               |
| `crossbow`  | two bow limbs across the front of a rail, a string               | a cradle on the rail                          | "pull the string back along the rail"                 | b: limbs bend back; c: limbs straight and forward                                      |
| `ballista`  | a giant crossbow on a stand: two limbs, a rope, a winch          | a sliding cradle on a long rail               | "wind it back and let go"                             | as crossbow; the winch wheel turns                                                     |
| `spring`    | one fat coil spring along the firing line                        | a cup or plate on the spring's front end      | "pull the knob, the spring squashes, boing"           | b: knob pulled back, coils squashed tight; c: cup thrown forward, coils stretched      |
| `pump`      | a plunger pulled out of a tank (a giant bicycle pump)            | a wide nozzle that holds the shot like a cork | "pull the handle out, it pops"                        | b: plunger handle pulled right out toward the viewer; c: handle slammed in             |
| `catapult`  | a throwing arm on a hinge, twisted rope or a spring              | a cup on the arm's end                        | "pull the arm down, it flings"                        | b: arm pulled back and down toward the viewer, cup low and near; c: arm thrown forward |
| `cannon`    | a big spring plunger at the back of a fat barrel (a cork cannon) | the muzzle, plugged by the shot               | "pull the knob back, pop!"                            | b: knob pulled right back, spring long; c: knob slammed in, barrel jolted              |
| `trebuchet` | a long arm on an axle and a heavy counterweight                  | a sling cup on the arm's long end             | "wind the arm down, the weight drops, it swings over" | b: long end down toward the viewer, counterweight high; c: arm swung right over        |
| `colossus`  | two or three of the above on one giant                           | named in its spec                             | named in its spec                                     | named in its spec                                                                      |

Small launchers (slings, wrists): **the handle is the tank**, a see-through bottle or tube, so the ammo shows from every side.

## Views

| Picture                                                    | View                                                                                                                           | Loaded?      | Hands                                                                                                                                                                                                                                                                                            |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Card** (and the reveal's hero, the same painting larger) | three-quarter, from the front and a little above, aimed up and to the left, the pull end at the lower right; the whole machine | yes (rule 3) | none; S5 and S6 have a tiny Granny at the controls for scale                                                                                                                                                                                                                                     |
| **Rig a** (rest)                                           | from directly behind and a little above, upright, pointing straight up the picture                                             | no (rule 2)  | S1, S2: two small cartoon hands from the bottom edge, pink floral cuffs, one gold bangle, at most a third of the height. S3: hands on its grips at the very bottom. S4: hands on push handles at the bottom edge. S5, S6: no hands and no Granny (the game stands a tiny Granny at the controls) |
| **Rig b** (drawn), **c** (released)                        | the same canvas as a; only the energy part moves                                                                               | no           | exactly as a                                                                                                                                                                                                                                                                                     |
| **Projectile**                                             | side-on, flying right                                                                                                          |              |                                                                                                                                                                                                                                                                                                  |
| **Parts** (trebuchets, colossi, catapults from S4)         | cut from the rig: body without the arm, the arm far (up and away), the arm near (down toward the viewer)                       | no           | as the rig                                                                                                                                                                                                                                                                                       |

## The steps for one launcher

1. **Spec.** `tools/launcherkit/specs.json` has its row (written by the art director). `python3 tools/launcherkit/prompt.py <id> <view>` prints the exact prompt for `card`, `rig`, `b`, `c`, `ammo`, `body`, `armfar`, `armnear`.
2. **Card.** One launcher alone on white. Reference pictures: the owner's blaster sheet and the tier's anchor card. Pick the variant that best shows the mechanism; save every kept raw to `_art_inbox/launchers2/v2/<id>/card.jpeg`.
3. **Rig a.** A new picture made **from the card**: attach only the launcher's own approved card (and the hands anchor `_art_inbox/launchers2/v2/_anchors/hands.jpeg`, named in the prompt as "for the hands and the viewing angle only"). Compare with the card before going on; redo it until it is the same object. Save as `rig-a.jpeg`.
4. **Rig b, rig c.** Two edits of `rig-a` in one conversation ("change only ..."). The hands and the body must not move. Save as `rig-b.jpeg`, `rig-c.jpeg`. Erase any band or string the edit adds.
5. **Projectile.** Painted in sheets of six from the specs' `ammo` lines; save as `_art_inbox/launchers2/v2/_ammo/sheet-NN.jpeg` with its ids in `_ammo/sheets.json`.
6. **Manifest.** `_art_inbox/launchers2/v2/<id>/manifest.json`: which file is which, the tool and model, and anything the cutter must know.
7. **Cut.** `python3 tools/launcherkit/cut.py <id> ...` writes `public/sprites/launchers/<id>/card.webp` (400 px wide, 32 KB), `hero.webp` (the same picture up to 1000 px), `public/sprites/launchers/rig/<id>_a|b|c.webp` (480 px tall, 35 KB; 60 KB for S5 and S6), `public/sprites/launchers/ammo/<id>.webp` (160 px, 12 KB), and the ties and seat into `tools/launcherkit/out/`.
8. **Identity sheet.** `python3 tools/launcherkit/identity-sheet.py <ids> --out reports/launchers/<batch>.jpg`: for each launcher its card, rig a, b, c and projectile side by side on dark and on grey, with black silhouettes.
9. **The gate.** A reviewer who did not paint it scores it (below). A failure goes back to step 2 or 3 with the failed check's number.

## The identity gate

Scored from the identity sheet, one launcher at a time. **Checks 1 to 6 must all pass**; 7 to 10 may each fail once across a batch before the batch is sent back.

1. **Parts.** Every part named in the spec's `object` is in the card and in the rig, in the place the other view implies.
2. **Colours.** Each part has the same colour in every view.
3. **Proportions.** The big shapes (fork against handle, tank against body, arm against frame) agree between views to about a sixth.
4. **Silhouette.** The rig's outline is what the card's object would look like from behind: no limb, prong, tank or wheel gained or lost.
5. **Nothing loaded in the rig.** No band, string, rope between tips, pouch, balloon or projectile in a, b or c. The card's bands, if any, are orange rubber and brown leather, tied at the tips.
6. **Mechanism.** In both views a child can point at what stores the energy, where the shot sits and which way it goes; no trigger, pistol grip or gun stock anywhere.
7. **Frames.** Between a and b only the energy part moves and it moves a lot (a sixth of the launcher's pixels or more); hands and body are still.
8. **Style.** One thick, even, dark navy line; flat candy colour; no hatching, sparkles, motion lines or text; the same in every view.
9. **Tank.** The ammo shows (tank, cup, belly) in the material's colour, in the card and the rig.
10. **Cut.** No white fringe on dark or grey, enclosed gaps open, sizes inside their caps.

A reviewer writes one line a launcher: `id: PASS` or `id: FAIL 2, 4 (the tank is blue on the card and clear on the rig; the rig has lost the brace)`.

## Tools and limits

- **Flow** (`flow.google.com`, the owner's project): cards. Settings found on 2026-12-23: Image, 4:3, Nano Banana 3, 2k, Thinking High, x4. About 75 native 2K pictures a day (a generation at x4 is four); the limit resets 24 hours after the first picture. Put back any setting changed.
- **Gemini app** (`gemini.google.com`, Images): rig a from the card, the b and c edits, small repairs; cards too when Flow's allowance is spent. No fixed daily number.
- **One Chrome driver at a time** on the owner's Mac: painters run one after another, one tab, closed afterwards. Never enter a password. Never press "upgrade".
- Raw pictures live in `_art_inbox/launchers2/v2/` (not in git; it is the main checkout's folder, linked into the worktree).
