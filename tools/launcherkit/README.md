# The launcher kit

The tools of the launcher art pipeline (`docs/LAUNCHER_PIPELINE.md`), run from the repo root in this order:

1. `python3 tools/launcherkit/prompt.py <id> card|rig|b|c|...` prints the painter's exact prompt for one view, from `specs.json` (step 1).
2. `python3 tools/launcherkit/cut.py <id> ... [--only card|rig|ammo|parts]` cuts the raws in `_art_inbox/launchers2/v2/<id>/` (and the projectile sheets in `_ammo/`) into `public/sprites/launchers/`: card, hero, rig frames a, b, c on one common canvas, a giant's parts, the projectile (step 7). It then rewrites `out/art.json` from the files on disk and `src/scenes/carnival/launchers/art/newArt.data.ts` for the launchers in `passed.json`. `--all` cuts every folder; `--write-data` only rewrites those two.
3. Read what `cut.py` prints: registration, ground shadows and loose marks removed, and the cleaner's second opinion on enclosed white. Put what its rules get wrong in `fixes.json` (its "about" line explains every key) and run step 2 again.
4. `python3 tools/launcherkit/identity-sheet.py <id> ... --out reports/launchers/<batch>.jpg` draws the identity sheet from the cut files: every view on dark and on grey, silhouettes, what moved between rest and drawn, the ties and the seat (step 8).
5. A reviewer who did not paint it scores the sheet (the identity gate, step 9). A launcher that passes is added to `passed.json`; `cut.py --write-data` then ships it to the game.

The modules behind `cut.py`: `kit.py` (paths, catalogue, manifests, encoder), `matting.py` (the white ground, shadows, loose marks), `register.py` (frames and parts onto frame a), `rigcut.py`, `cardcut.py`, `measure.py` (top, ties, a seat in each frame, a giant's tiny Granny from `fixes.json`) and `record.py` (art.json and the data file). `tests/unit/launcherKitData.test.ts` checks the data file against the catalogue and the pictures on disk.

The same modules cut the Carnival's premium padlock (`docs/PADLOCK_ART.md`): `python3 -I tools/launcherkit/cut-padlock.py` cuts `_art_inbox/padlock2/` into `public/sprites/ui/padlock2/` (Dull, Gold and Open on one canvas, the six pieces of the break, the three gems) and writes `src/scenes/carnival/goal/padlockArt.data.ts`; `python3 -I tools/launcherkit/padlock-sheet.py` draws its review sheet, `reports/padlock-art.jpg`.
