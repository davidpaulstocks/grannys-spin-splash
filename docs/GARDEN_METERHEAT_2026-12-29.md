# Garden meter heat, touch travel, landing reticle, charge blast and aim cone (2026-12-29)

Owner: "a small flick and it fully charges... decrease its sensitivity by around half on iPhone... a graduation of power from different colours... bubbling of hot... versus tepid"; the landing mark is "a very basic shape, a strange orange blob"; "we still need the fully charged ability... a super powerful shot"; "very easy to send it to the bottom left or bottom right corner".

## Research (short)
- Sports and casual games (Wii/Switch golf, Mario Golf, Golf Clash, Angry Birds) read power from one thing: a fill that rises with the pull, a marker at the current level and a distinct "max" beat (flash, shake, chime). Colour is a ramp from cool to hot, never the only cue.
- Accessibility guidance (Game Accessibility Guidelines; Xbox guideline 102): no essential information by colour alone; add shape, pattern, motion or sound; keep the marker high-contrast on a dark track; a number or pattern change at levels helps. Adjacent hues on a gradient blur for colour-blind players, so the stages must also differ in motion.
- Haptics: `navigator.vibrate` works in Chrome and most Android browsers, not at all on iOS (all iOS browsers use WebKit). Feature-detect, never rely on it, and pair it with visual and audio feedback.
- The heat metaphor (thermometer, kettle) needs no words: cool aqua, warm yellow, hot orange, boiling red with bubbles and steam.

## Recommendation, built
A heat ramp tied to the three row lines, with the non-colour cues stepping up at the same lines. Kill switch `METERHEAT_ON` / `?meterheat=0` (`src/scenes/carnival/meterheat/`).
- The liquid is baked pale and tinted per frame: aqua at the foot, yellow at the near row's line, orange at the middle's, red at the top, and a full pull flickers red/gold (5 Hz).
- Stage (tepid, warm, hot, boiling) changes at the three row ticks and at a full pull. Bubbles rise inside the liquid, more and faster each stage (1.5, 4, 8, 16 born a second; 38 to 160 px/s); steam puffs over the top from the hot stage; a full pull shakes the bar 1.6 px and glows. Pooled: 8 bubbles, 2 steam images. A slow device (`LOW_POWER`) draws 3 bubbles and no steam or shake (a deliberate small exception to "none": the rising motion is the non-colour cue for phones).
- The landing reticle, its glow and the bomb ghost take the same colour (`heatHook`).
- A tick climbs in pitch every tenth of the bar, a chirp on each row line, a double chirp at full (`heatSound.ts`, `HEAT.sound`); `navigator.vibrate` at each row line and at full where it exists (`HEAT.haptics`).
- The knob handle no longer overhangs the bar: it is kept inside the top and no wider than the bar.

## Landing reticle
Replaced the pale orange blob (`depthcue/reticleArt.ts`): flat lawn ellipse with a soft shadow, a dashed outer ring, a crisp ring with four ticks, a crosshair and a splash drop at the centre, drawn pale and tinted by the heat. When a creature is on it, the ring is thicker and there is an extra bullseye ring (no orange fill); the creature brackets are as before. With the meter heat off the old three puddles return.

## Touch travel (about half the sensitivity)
`TOUCH_TRAVEL_SCALE` 1.9 in `pullfeel.data.ts` (inside the pull feel, so `?pullfeel=0` removes it): a finger, or an upright view 760 px wide or less, needs 1.9 times the travel for full power. The forgiving first three shots no longer saturate at 55% (`forgivingFullAt` 1). Finger travel on a 414x896 phone, css px (landing at or beyond each creature row's height; `tests/unit/touchTravel.test.ts`):

| row y | before | after | first 3 shots before | first 3 after |
|---|---|---|---|---|
| 454 (nearest) | 41 | 68 | 28 | 68 |
| 400 | 63 | 112 | 40 | 112 |
| 350 | 81 | 148 | 50 | 148 |
| 303 | 97 | 179 | 59 | 179 |
| 262 | 110 | 205 | 66 | 205 |
| 200 | 128 | 242 | 76 | 242 |
| 130 (far) | 149 | 282 | 87 | 282 |
| full power | 149 | 283 | 88 | 283 |

The nearest row is still reached by a gentle pull (the lightest pull lands in front of it). 283 css px is about 4.4 cm on a phone; the bottom-safe band shortens a full pull when a press starts low. Desktop mouse (wide view, no touch) is unchanged.

## Charge blast (`superbomb/`, kill switch `CHARGEBLAST_GARDEN_ON` / `?chargeblast=0`)
The old column blast stays off in the Garden (it chains and wipes). In its place a full pull held about a second (`SUPER.holdMs` 1000; a 160 ms dip is forgiven) charges ONE bigger bomb: 1.8 times the size, a golden glow under it, a splash of 120 px upright / 100 px sideways where it lands (it hits neighbours there), hits paying 1.35 times while it is up and 350 ms after, a landing of two rings, droplets and a camera kick. The meter shows it: a gold ring fills round the knob while held and beats with a glow when charged. After a super throw nothing charges for 1.5 s. Still one bomb, no chaining, one flight at a time. Economy (not run through a driven model, which does not exist for this): a super cycle is hold 1.0 s + flight about 1 s, overlapping the 1.5 s cooldown, so about 2.5 s per throw against about 1.3 s for a plain one; a hit pays 1.35 times plus any splash neighbours (about 1 to 3 in a crowd), so per second it pays roughly 1.3 to 1.8 times a plain hitting throw, and only when the aim is held steady at full for a second. Raise `cooldownMs` or lower `payMul` to tighten. Charging is fed from the power meter, so `?powermeter=0` also turns it off.

## Aim cone (`aimcone/`, kill switch `AIMCONE_ON` / `?aimcone=0`)
A pull's angle depends on its sideways drag only, and reached 74 degrees from straight up (nearly level, so the shot ran to the floor corners). Now it stops at 47 degrees upright and 57 sideways (the top corners are about 30 and 48 degrees from the muzzle) and eases in (curve 1.8 against 1.5). With the touch scale the sideways drag to reach the edge doubles too. Degrees from straight up for a full pull of 467 px (`tests/unit/aimCone.test.ts`):

| sideways drag, share of full pull | before | after upright | after sideways |
|---|---|---|---|
| 0.15 | 2 | 1 | 1 |
| 0.3 | 10 | 4 | 5 |
| 0.5 | 24 | 12 | 15 |
| 0.75 | 47 | 27 | 33 |
| 1 and beyond | 74 | 47 | 57 |

Every shot points up the screen. The ring, arc and ghost all read the same clamped angle. Not changed: a mouse click or a tap lob throws at the spot clicked, however low.

## Seen
Headless Chrome, touch drags at 414x896 and mouse at 1280x720, sound off: `reports/meterheat-phone-0-25-50-75-100.jpg`, `reports/meterheat-desktop.jpg` (pulls 25/50/75/100%), `reports/chargeblast-phone.jpg` (held at full 0.5 s and 1.4 s, thrown, in flight, landing with splash and pay).

## Not verified
A real phone, a real thumb, any sound or buzz, the feel by a person, the colours for a colour-blind player, frame cost on a slow phone, the super bomb's pay in a driven run, the angle cone on a sideways touch screen, and the charge's teaching (no lesson shows it yet; the ring filling is the only hint).
