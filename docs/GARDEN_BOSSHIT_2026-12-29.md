# Garden boss hit and boss hearts (2026-12-29, branch `bossimpact`)

Owner: "when the Scarecrow lunges towards you, you don't take obvious damage. It doesn't feel that scary"; then "would it be better for the boss to have hearts too?"; then "do this for other characters before the boss".

## What was built (`src/scenes/carnival/bosshit/`)
Kill switches: `BOSSHIT_ON` and `BOSSHEARTS_ON` in `bosshit.data.ts`; `?bossheart=0` and `?bosshit=0` (test-link builds).

1. **Telegraph.** When the boss rears back to throw something aimed at Granny (`BossAttacks`, one hook), a red warning ring swells on the ground under her, five crows scatter and a synthesised sting plays. The warning time is the existing tell (`MIN_TELEGRAPH_S`), unchanged. For other aimed threats (wave minions, anything `DamageFeel` slams) the ring starts as soon as the thing is in flight.
2. **Strike.** While a villain fights, the thrown thing is drawn as a big glove on a purple coat sleeve, swelling as it comes, with smear lines behind it (above the play line by `BossBlow`, below it through `MinionSlam.skin`). Other creatures keep their own picture.
3. **Impact.** Hit-stop (existing `DamageFeel`), shake, red-orange full-screen flash, starburst with a comic word ("POW!" for the boss, "BONK!" for the others), straw and feathers, a deep thud plus synthesised boing (through `audioBus`), `navigator.vibrate` where present. Boss slams are now staged as `boss` rather than `minion`, which uses the stronger shake and hit-stop already in `DamageFeel`; damage is unchanged.
4. **Heart loss.** The lost heart swells at screen centre, cracks in two and falls (`HeartPop`), while the row heart breaks as before; the world slows for a beat; the boss cackles and recoils.
5. **Lighter for others.** `BLOW.minionShare` (0.6) scales the burst, flash and pieces for non-boss hits; `LOW_POWER` has a weaker flash and fewer pieces.
6. **Boss hearts.** The boss bar is replaced by a row of six gold hearts on purple with a straw-hat badge (`BossHearts`), in the old bar's slot (clear of the cage badge, pause, hearts and meter at 414x896 and 1280x720). Health maps to half hearts (`bossHalves`, equal slices, a part slice is a half). A hit pops the heart (shards, row shake, badge flinch); a big hit pops several in a cascade, last first; the last heart pulses; defeat shrinks the badge and clears the row; a refill pops hearts back. `?bossheart=0` restores the old bar.

## Balance
Unchanged: three hearts, same damage, same warning times. Not retuned. The only behaviour change is the staged hit kind for boss slams (feel only).

## Evidence (`reports/`)
`bosshit-sheet-boss-desk.jpg`, `bosshit-sheet-boss-phone.jpg` (wind-up, fist travel, impact, heart pop, recovery), `bosshit-sheet-wave-desk.jpg` and `bosshit-sheet-wave-phone.jpg` (a pre-boss hit, "BONK!", same heart pop). Driver: `tools/r3d/boss-hit-shot.mjs` (`--mode wave` for the pre-boss hit). Boss hearts are visible in every boss frame (gold row, one heart greyed after the hits).

## Not verified / honest gaps
- The pre-boss hit was triggered with `__jeopDebug.slam()`, which skips the wind-up, so the ring on a natural wave attack was not captured; the ring was seen on boss attacks only.
- A reusable `threat/` folder with a scale parameter was not made; the module is `bosshit/` with `blowShare` and the `fromBoss` flag standing in for scale (minion and boss). A separate villain tier is not distinct.
- Nobody has heard any sound; touch, a real phone, haptics, LOW_POWER on a slow device, the boss hearts cascade, defeat and refill sequences were not seen on screen (unit-tested mapping only).
- Not played by the owner.
