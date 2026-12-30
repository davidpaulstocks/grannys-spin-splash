# Garden cast, second pass (2026-12-30, branch `cast2`)

Owner: "strange that you have some of the old characters plus some of the new... some of the new ones blend into the tree... good to have more scary looking weird characters."

## What was built
- **One spawn guard** (`src/scenes/carnival/cast2/`): in the Garden every id passed to `TargetField.spawn` goes through `guardId`; a retired cute character becomes a gang member by kind and motion (treat to trophy, thief to Magpie, heavy to Gnome, flier to Crowling, hover to Mole, ground to Pip). Boss, singer, loot (trophy, crown), balloons and the three set pieces pass through. `?cast2=0` (test-link builds) restores everything.
- **Non-field paths:** the swooper cast is empty in a gang place (the Garden no longer throws the Disco and Haunted bandleaders); hidden critters are the gang's; the fence pigeon and chest runner wear gilded gang pictures; start-up fetches only the art that can appear (see audit).
- **Readability recipe:** brow and neckerchief are no longer drawn when the body is behind a bush or trunk (the floating dark marks on foliage were the main cause of "blends into the tree"); a soft warm glow behind every gang body (baked once, pooled, 6 on LOW_POWER); a small per-member lift of the body's colour; a set-piece gnome and the crow loom wear the Grim Gnome and Crowling marks.
- **Reaction states:** a struck member with more than one hit gets a flat, drooping brow and a baked blue dizzy spiral over it (none on LOW_POWER). Angry, then soggy and dizzy, with existing marks only.
- Tools: `tools/cast2/audit.mjs` (full Garden run, logs every hittable id and fetched file), `contrast-shots.mjs` + `contrast.py` (renders members at six lawn positions with and without, edge contrast).

## Audit (phone profile, wave 1 to boss, 0 errors)
Before (`reports/cast2-before-phone.json`): cupcake, balloons, bm_balloon, gnome swing set piece plus the gang; pictures included `carn_leader_disco`, `carn_leader_haunted`, `golden_painted_pigeon`.
After (`reports/cast2-after-phone.json`): `balloons, bm_balloon, boss_p_garden, crown, gang_crowling, gang_mole, gang_pip, gang_slug, sp_garden_star, trophy`. The cupcake is gone (now a trophy), no other-world singer is shown or fetched, no retired creature picture is loaded. Remaining non-gang ids are faceless balloons, the boss, the loot and the gnome swing set piece (dressed as a Grim Gnome).

## Contrast measurement: inconclusive
`reports/cast2-contrast-{before,after}-phone.json/.jpg`. Mean blend (share of outline under dE 14): before 35.0%, after 42.7%. This must not be read as the recipe making things worse: the diff mask now includes the glow halo (so the measured edge is the soft glow), and in most sampled lawn positions the creature stands behind a bush and is hidden by cover in both runs, so the numbers are dominated by empty crops. The measurement therefore does not show the readability gain, and `LIFT` and `RIM` values are initial guesses, not tuned.

## Not done / unverified
- No frame-by-frame before and after of the final recipe at a phone's play positions; the contrast numbers are unreliable (above). Existing before-frames: `reports/gang-after-phone-cast.jpg`.
- Spawn lanes avoiding trunks not built. Role icons not built. Gang art is still the old paintings (sock puppet, storm cloud, raccoon); no new art was made.
- Not seen on a real phone, with touch, or by the owner; LOW_POWER cost not measured; sound not involved.
- The swooper suppression in the Garden is a deliberate trade-off (fewer flying hazards there).
