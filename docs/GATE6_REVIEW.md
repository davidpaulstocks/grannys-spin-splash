# Gate six: the first six launchers of the new look (2026-12-23)

The gate of `docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md` (section 7.8, phase 0): six launchers painted in every view before the rest are made, so the owner can judge the look. **Contact sheet: `reports/gate6-contact.jpg`** (dark, mid-grey, and today's slingshot set beside the new rest frames). Painted by Claude in the owner's Flow project and Gemini; **not seen by the owner, not wired into the game.**

## The six, and every view each has

| # | id | What it is | What is exciting about it |
| - | -- | ---------- | ------------------------- |
| 1 | `shark_soaker` | Sling: a grinning shark riding a blue fork, orange bands, a clear tube of water for a handle | The shark is the first thing a child sees; the bands and loaded pouch say "pull me" |
| 2 | `bubble_blitz` | Sling: two bubble-wand hoops with rainbow soap film as the prongs, a soap bottle for the grip | The hoops shimmer; the ammo is a soap bubble |
| 3 | `squirter` | Wrist rocket: a pink fork with an arm brace and a little pump-soaker tank and gauge | The old soaker turned into a slingshot, recognisably the same toy |
| 4 | `slime_slinger` | Spring: a cup of slime on a fat coil, a pinball-style pull knob on an orange base | Best motion of the six: squashed, then slime flies |
| 5 | `rocking_chair_flinger` | Catapult: Granny's rocking chair with a throwing arm, cushion cup, rope coil, crank and knitting basket | The funniest idea; the first thing on the floor, not in the hand |
| 6 | `paper_plane_launcher` | **Crossbow** (ladder no. 7): a paper aeroplane stock, two rulers for limbs, a rubber-band string, a dart in the groove | The gate's crossbow; plainly pulled back and let go |

**Change from the strategy:** its gate is launchers 1 to 6; **Splash Jr (6, a pump) was swapped for the Paper Plane Launcher (7)**, because the owner asked for a crossbow in the gate and for anything that reads as a toy gun to be rejected; every version of Splash Jr did.

**Views made for each** (all six have all of them): card `public/sprites/launchers/<id>/card.webp` (three-quarter hero, 380 to 420 px wide), reveal picture `<id>/hero.webp` (760 px, native 2K cell, no upscale), rear rig frames `public/sprites/launchers/rig/<id>_a|b|c.webp` (rest, drawn, released; no band, pouch or ball: the game draws those), projectile `public/sprites/launchers/ammo/<id>.webp` (160 px). The rig frames are **not** at the live path `public/sprites/rig/launchers/`, so nothing in the game changes; moving them there (and the data files `tools/gate6/*.data.ts`) is the wiring step. That is **six files a launcher**; 540 for ninety.

## What I would say honestly

- **Good:** the cards are in the owner's own blaster style (thick navy line, candy colour, see-through tanks) and, after round three, all six read at once as pull-back launchers. The new rear views use cartoon hands in the toys' style, a fifth the size of today's realistic hands, so the launcher is the picture (bottom band of the contact sheet).
- **Weak:** (a) this gate shows nothing of the escalation: all six are S1 to S3, so it cannot tell the owner whether a trebuchet or the Castle Crasher will look as good. (b) Rear-view motion is subtle for the slings and the crossbow (prongs bend a little); the chair needed two extra edits to show its arm moving. (c) The card shark sits beside the fork; on the rig it is centred on it: recognisable, not identical. The Squirter's arm brace shows on the card and hides on the rig. (d) The rocking chair card is 43 KB, over the 32 KB cap; others fit. (e) Card sheets paint bands and a loaded pouch (to read as launchers, the owner's request) while the strategy (7.1) said never paint them: the card is a still picture, so this is deliberate, but say yes or no to it.
- **Pump and cannon engines (26 of 90 in the strategy) will fail the owner's new rule** that every launcher must read as pull-back-and-release: the pump blasters look like toy guns. Either give them a visible pull (a plunger, a lever, a spring) or rethink those engines before painting tiers 2 to 9.
- **Crossbows in the strategy:** 8 (`paper_plane_launcher` 7, `stapler_squirter` 16, `peacock_blaster` 31, `vine_whipper` 34, `crown_jewel` 46, `traffic_light_blaster` 49, `dragon_drencher` 60, `aurora_blaster` 74), plus 10 ballistas (giant crossbows: `goal_getter` 21 to `supernova` 88). Enough in number, but none in the first six and only two before launcher 25; if crossbows matter, move one or two earlier (the Stapler Squirter to 9, say).

## Generations rejected, and why

- **Card round 1 (4 variants):** the shark, Squirter and Splash Jr were pistols with triggers; the shark a whole-shark water pistol, not a fork; no visible launch mechanism on 1 to 3 and 6.
- **Card round 2 (4 variants, "not pistols"):** props instead: a shark on a stick (three of four), a soap bottle with two wands, a cooking pot on a spring; no band, pouch or cradle anywhere, so nothing read as a launcher; Splash Jr still a toy gun.
- **Card round 3:** variant 2 kept. Variant 1 rejected (shark back on a pistol grip); variants 3 and 4 are usable alternates (in Flow).
- **Rig rest sheet:** variants 1 to 3 drew the chair side-on; variant 4 kept, with the shark and Squirter cells from variant 2 (variant 4's shark had wooden prongs, not the card's blue). The chair's hand crossed into the next cell and was shifted 60 px.
- **Gemini frame b, first try:** it added bands to two slings and put the crossbow string back; a follow-up erased them. The chair did not move in b or c: fixed with one chair-only edit each in a new chat.
- **Projectile sheet:** variant 4 kept (tidiest bubble and dart).

## Prompts that worked (full text in this session's Flow history)

- **Card (Flow):** "Six toy water-balloon LAUNCHERS ... Every one must read instantly as a pull-back-and-release launcher: its launching mechanism is big and obvious (thick stretchy rubber bands, a bowstring, a big coiled spring or a throwing arm), it has a cradle, pouch or cup that holds a small round water balloon, and it clearly points forward. Not toy guns, not props." Then one sentence each saying the mechanism first ("a hand-held slingshot: its Y-shaped fork IS ..."). Naming the mechanism is what fixed it; "no pistols" alone produced props.
- **Rig rest (Flow):** the strategy's prompt plus "Use the second attached picture only for this viewing angle", "small cartoon hands ... not realistic, no wrinkles", and one clause each saying what is seen from behind.
- **Frames (Gemini):** one sentence a launcher by engine; then "erase only the thin strings ... keep the prongs bent exactly as they are now"; for the catapult, a chair-only edit describing the cup "low and close, bigger because it is nearer" (b) and "high, smaller because it is further away" (c).

## Flow and Gemini findings

- **Flow models now:** Nano Banana 3 (the default here, with a 1k / 2k switch, a Thinking level Low / Medium / High, and "Extra thorough" x1 to x4); Pro is gone. The owner's project was set to **Image, 4:3, Nano Banana 3, 2k, Thinking High, x4**; every generation used exactly that, so nothing had to be put back.
- **Used today:** 5 Flow generations at x4 (20 native 2K pictures: 3 card rounds, 1 rig rest sheet, 1 projectile sheet), under a third of the strategy's quoted 75 native 2K a day; 6 Gemini edits, no limit met. Each generation took 50 to 90 s.
- **Uploading references** needs the file input caught: Flow and Gemini create it on click and open the native picker, so the page's `HTMLInputElement.prototype.click` was wrapped to keep the input in the page and hand it the file. A file in the repo with a second hard link is refused by the upload tool: copy it out first.
- **Downloads:** Flow's 2K download and Gemini's More options, Download both worked repeatedly in one tab today.

## Budget for ninety

Per sheet of six: 3 Flow generations kept (card, rig rest, projectile) plus about 1.5 card retries, and 4 to 6 Gemini edits. Fifteen sheets: about 70 Flow generations; at x4 and 2K that is about 280 native 2K pictures, **four days of Flow's 2K allowance**, or two if rig and projectile sheets drop to x2. Giants (S4 to S6) need parts (body and arm) on top. Gemini: about 80 edits across the set, inside its rolling budget at today's rate.

## What I would change next

1. Paint a **second gate of three giants** (MEGA CANNON, Castle Crasher, Giraffe Flinger) before tier 2, since scale is the strategy's main idea and this gate does not test it.
2. Decide the pump and cannon question above, and paint bands on cards or not, before sheet 2.
3. For catapults from behind, paint the arm as its own picture (the strategy's E10) rather than asking Gemini to foreshorten it frame by frame.
4. Use Flow's 2K upscale for `hero.webp` (today's are 760 px, not the strategy's 3x card).
