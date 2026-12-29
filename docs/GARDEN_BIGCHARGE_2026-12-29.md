# The big charge blast, back in the 3D Garden (2026-12-29)

The owner, after playing the 3D Garden: the charge indicator was "what looks like a fried egg ... way less impressive than what we had at the beginning, where we had a big charging ring going around and then ... a noticeably more dramatic and impressive projectile ... I want to see visibly that I am charging up to something impressive, and then I want to feel a dramatically more powerful strike". And, for the strike only: "it's okay to show chain strikes between the creatures ... in the powerful mode. It was just happening too much and it became confusing."

Branch `bigcharge`, not merged. Seen by Claude in headless Chrome (touch at 414x896), sound off. **Not played by the owner, not tried on a real phone, no sound heard.**

## What the original had (recovered from `src/scenes/carnival/charge/`, `reports/fp-charge-*.jpg`)

- A pull held still 0.3 s, then pressure built for 1.8 s: a ring of 28 ticks round the launcher filling white, gold, orange (`ChargeFx`), a hot glow on the pouch, steam from the muzzle, the band/ring/glow shaking more and more, the screen's edges warming, a camera tremble, a rising whine and a hum at FULL (`ChargeAudio`).
- At FULL a flare and shock ring; the launcher throbbed.
- The release was a column of water up the whole screen (`BlastFx`, `RefinedBlast`): a boom and roar, a camera shake, a 90 ms hold, every creature in the column popped, a salvo from the pouch.
- It was switched off in the Garden by one-bomb (`oneBombNow()` returns early in `ChargeHook`). Its audio class (`ChargeAudio`), art (`warmChargeArt`, `CHG`) and the sling's `pouch` hand-over still exist and are reused here.

## What is built (`src/scenes/carnival/bigcharge/`, kill switch `CHARGEBLAST_BIG_ON`, `?chargebig=0`)

Charging (the charge itself is still `superCharge`, fed by the power meter):
- A full pull must be held **0.5 s** (`SUPER.delayMs`) before anything shows, so an aiming drag or a flick never charges. Then a big ring (0.26 of the view's shorter side, 110 to 200 px) fills round the launcher over 1.2 s, gold to orange to white-hot, with a bright head at the arc's end; baked, one image whose frame changes (`BigChargeFx`).
- Sparks spiral in toward the pouch (more as it fills), an orb swells in the pouch, the screen's edges glow in the heat colour, the camera rumbles, the pouch shakes more and more (the band takes the shake through `ChargeHook.shake`), and the original rising whine and hum play (`ChargeAudio`).
- At READY the ring bursts outward, a flare lands, sparks fly, a chime plays, and the ring becomes solid white and circles.
- The old gold ring on the meter's knob (the "fried egg") is gone (`ChargeRing.show` hides when the switch is on). With `?chargebig=0` it and the plain gold bomb come back.

The bomb: 2.6 times the size (was 1.8), a white core, an orange halo, a gold flame and a steam trail. Still one bomb a throw, still one flight, the same depth arc, shadow and landing cue.

The strike (`BigStrike`, `BigChain`): at the landing a 70 ms hold, a flash, a camera shake and a zoom punch, three shock rings across the lawn, a stain on the lawn, 64 droplets and gold glints, coins to the counter, "SUPER SPLASH!", the deep boom plus the original water roar. The splash radius is 110 px upright and 95 sideways (the plain bomb has none).
**Then the chain** (the owner's exception, super strike only): from the creature the bomb hit, a jagged water-lightning arc leaps to the nearest creature within reach (200 px upright, 210 sideways), then on, **at most 6 leaps, one arc at a time, 110 ms apart**, each creature hit and paying 12% more than the leap before (capped at 1.6x; the super's own pay is 1.5x, bounded), "x2, x3 ..." over each, then a flourish ("CHAIN xN!", coins, droplets). Everything is over within 1.3 s of the landing, and **no new throw can start until it is over** (`airMs()` includes `chainLeftMs()`). Boss, hidden or ghost creatures are not chain targets (`CarnivalTarget.solid`, not boss). Ordinary throws never chain.
Cooldown after a super throw 2.5 s (was 1.5); the whole hold is 1.7 s.

Numbers: `bigcharge.data.ts` (looks, chain) and `superbomb.data.ts` (hold, cooldown, size, splash, pay). Pure rules and their tests: `bigRules.ts`, `chainRules.ts`, `tests/unit/bigCharge.test.ts`.

## Pay and balance

Per super throw the hit pays 1.5x, the splash neighbours 1.5x, and each chain leap 1.5 x (1.12 to 1.72, capped 1.6) = up to about 2.4x. A cycle is hold 1.7 s + flight about 1 s + chain up to 1.3 s, against about 1.3 s for a plain throw, so a super throw that reaches 4 to 7 creatures pays about the same per second as plain play plus a premium of roughly a third; one that hits nothing wastes 2.7 s. There is no driven model for the Garden's charge, so this is arithmetic, not measured. If it pays too much, lower `CHAIN.payCap`, `CHAIN.maxHops` or `SUPER.payMul`.

## Not verified
A real phone, touch feel, any sound, the frame cost on a slow device (all new bits are pooled or baked; `lightFx()` and `LOW_POWER` cut particles, the flash, the vignette, the shake and the hold), landscape beyond one capture, a first-time hint (the existing charge lesson is off in the Garden; the ring itself is the only teaching), the driven-model pay.

## Captures
`reports/bigcharge-phone.jpg` (414x896 touch: hold, ring at about 25 / 50 / 75 %, ready, release, flight, landing, chain) and `reports/bigcharge-desk.jpg` (1280x720 mouse). **The sideways mouse run did not charge** (the scripted pull never reached the super hold, phase stayed idle), so the big charge is seen upright only; sideways is unverified. The chain was read in the upright run (5 creatures leapt to, `__bigCharge().chain`).
