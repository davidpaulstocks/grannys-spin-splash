# Minions' look (2026-12-30, branch `minions`)

Owner (iPhone): the baddies are "teeny tiny things" with "two strange triangle-looking eyebrows... really cheaply made"; then, angry: "crap angry eyebrows on some of the images" (Kitchen: washing machine, knitted hat, helmet goblin), plus a red triangle under each and water-drop pips.

## Cause

`src/scenes/carnival/gang/` (`GangMarks.ts`, `gangArt.ts`, `marksRules.ts`): every painted gang member in a gang place (Garden's 2D ones, Kitchen, Workshop, Toy Shop, Funfair) had two baked marks drawn over it: a thick Ink V brow (the "triangle eyebrows") and a coloured neckerchief triangle with a patch (the red triangle marker). The drops over a head are `impact/HealthRows.ts` (the multi-hit health cue the owner asked for on 2026-12-24).

## Changed (kill switch `MINIONS_ON` in `src/scenes/carnival/minions/minions.data.ts`, `?minions=0` in test-link builds)

- **No face parts or neckerchief over painted art, anywhere.** `GangMarks.update` draws nothing when the switch is on. No replacement eyes either (a first try with baked eyes was dropped before it shipped: any overlay on a painted face is the same mistake). Villain-ness is carried by the creature's own painting, the existing grumpy ring/steam bubble (`TargetMark`) and the struck dizzy spiral.
- **Bigger minions in every place** (`minionSize`, hooked in `spectacle/targetSize.ts`): at least 1.5x (upright) / 1.25x (sideways) their table size, floor 124 / 108 logical px, cap 160 / 190 (bigger ones, minibosses and bruisers untouched). Garden keeps its spectacle size if that is larger. Hit circles follow size.
- **Entrance pop**: the body grows in from 35% with an overshoot over 0.28 s (`popScale`).
- **Health drops are smaller** (`PIPS.scale` 1.3 to 0.85).

## Not done

Per-species silhouettes, colour and idle/attack animation are the painted art's own; no new painted set was made. Which old fun characters to mix in more is the other helper's package (big surprise moments). Not tried on a real phone; boss and launcher code untouched. Frame sheets (390x844, headless Chrome, tapper): `reports/minions-{before,after}-{garden,kitchen,workshop,toyshop}-phone-sheet.jpg`.
