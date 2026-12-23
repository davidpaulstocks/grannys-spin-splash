# The launcher program: log (started 2026-12-23)

The running record of the launcher collection program: what is done, what is running, what is next. Written so the work can be picked up after any stop. The plan of record is `docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md`; the method is `docs/LAUNCHER_PIPELINE.md`.

**Branch:** `launchers` (worktree `.claude/worktrees/launchers`). Nothing is pushed and nothing goes to Poki from here; the coordinator merges at phase boundaries.

## The owner's word (2026-12-23)

"I want you to build ALL of the new weapons and make them ALL as high-end as possible." Do not ask him anything; decide and execute. His critiques of the gate-six sheet: The Squirter differs between its card and its rig; the Slime Slinger looks like two different contraptions and its logic is unclear; elastic bands are drawn in code, never painted into the views that work.

## Decisions taken (no questions asked)

| # | Decision | Why |
| - | -------- | --- |
| 1 | Pipeline version 2: one launcher a picture; the design written in words first; the rig painted from the approved card; frames b and c are edits of a; an identity gate nothing skips | The root cause of gate six's mismatches (`docs/LAUNCHER_PIPELINE.md`) |
| 2 | Rig frames never hold a band, string, pouch or shot. Cards may be loaded, with orange rubber and brown leather (the game's own band), tied at the same tips | The owner's instinct and the coordinator's rule |
| 3 | Pump and cannon engines are pull-back machines too: a pump is a plunger pulled out of a tank, a cannon is a cork-cannon with a spring plunger at the back. No trigger, pistol grip or gun stock anywhere | Gate six's reviewer found 26 of 90 would read as toy guns |
| 4 | Every launcher gets three rig frames (rest, drawn, released), the `one`-picture engines too | A plunger seen pulled back is what makes pump, spring and cannon read as pull-back |
| 5 | Small slings and wrists: the handle is the tank (a clear bottle or tube), so the ammo shows from every side | Card and rig agree by construction |
| 6 | Giants (S5, S6): the rig is painted with no hands and no Granny (the game stands a tiny Granny at the controls); the card has a tiny Granny for scale. The rig is seen from behind and well above, a little off straight behind | The strategy's risk note on giants seen from behind |
| 7 | Cards in Flow (style anchors, four variants to choose from); rig a, b, c and repairs in the Gemini app (conditioned on the card) | Splits the load between Flow's daily allowance and Gemini's rolling one |
| 8 | Kept from gate six after the identity check: Shark Soaker, Bubble Blitz, Rocking Chair Flinger. Repainted: The Squirter, Slime Slinger. Paper Plane Launcher: one edit to its card (it had a trigger guard and a gun grip) | The owner flagged two; the plane's grip breaks rule 4 |

## Phases

| Phase | What | State (2026-12-23, 23:10) |
| ----- | ---- | ----- |
| **P0** | Pipeline fix; repairs (The Squirter, Slime Slinger, the paper plane); the kit (`tools/launcherkit/`); the giants gate (MEGA CANNON, Castle Crasher, Giraffe Flinger) | **Done.** Nine launchers painted and cut; five live in play, four held in the wiring branch until its tests and the giants' rig are in |
| **Padlock** | The premium padlock set, cut and wired (the owner: "super cheap") | **Done and merged to main** (`docs/PADLOCK_ART.md`) |
| **Wiring** | New art in play: rig frames at class sizes, no band where the machine has none, painted projectiles, cards in the Line-Up, prize and gold bar | **Done and merged** (branch `lwire`); second round running: the giants on screen, the tiny Granny, the two-part arm swing |
| **Purse** | The treasure-chest gold purse set for the HUD (`docs/PURSE_ART.md`) | Chest states painted; icon, bits and present being painted; then the cut (`public/sprites/ui/purse/`, data file `src/scenes/carnival/purse/purseArt.data.ts` for the econ helper) |
| **Budget** | Give back 150 KB or more of start-up download (27.5 KB of headroom left under the 8 MB cap) | Running (the padlock engineer, branch `padlock2`) |
| **K** | Key art: the Poki square thumbnail and the two loading pictures (`docs/KEY_ART.md`); no granny pose needs repainting | Designed; next in the Chrome queue |
| **Badges** | Picture-only achievement medals as a kit (four blanks, one sheet of centre pictures) | Designed in `docs/KEY_ART.md` section 4; waits for the coordinator's progress design |
| **P1** | Launchers 1 to 24 painted and wired | 8 of 24 painted (1 to 5, 7, 23, 24); the other sixteen are designed (`specs.json`) and next in the Chrome queue in four batches of four |
| **P2** | Launchers 25 to 51 | 1 painted (38, the Giraffe Flinger); specs to write |
| **P3** | Launchers 52 to 90 | Specs to write |
| **Eng** | Payloads (volley, cluster, roller, mega), the area payload for slow engines, engine feel and sounds | Not started: one engineer at a time beside the painter (the machine is short of memory, and usage limits have cut helpers off three times today) |

## The Chrome queue (one driver at a time)

1. Purse: icon, bits, present (running).
2. Key art: thumbnail (Flow, four variants a go, twice; a Gemini alternate), loading wide and tall (Gemini edits of the shipped pictures).
3. P1-a: `splashjr`, `hydro_blaster`, `snowball_slinger`, `popcorn_popper`.
4. P1-b: `bowling_ball_blaster`, `whistle_blaster`, `coffee_cannon`, `spin_cycle_soaker`.
5. P1-c: `teddy_blaster`, `stapler_squirter`, `tea_kettle_torrent`, `soaker3000`.
6. P1-d: `windup_zapper`, `cricket_bat_blaster`, `goal_getter`, `strike_popper`, and the P1 projectile sheets.

Flow's daily allowance: about 40 of 75 native 2K pictures are used (it resets about noon on 2026-12-24). The Gemini app has carried every rig, the padlock and the purse with no limit met, so P1's cards are painted there too (two candidates a card) and Flow is kept for the thumbnail.

## How a batch goes (so anyone can pick it up)

1. The lead writes the specs (`tools/launcherkit/specs.json`); `python3 tools/launcherkit/prompt.py list` shows what is designed and what has passed.
2. A painter (one Chrome driver) paints card, rig a, b, c (and parts for a giant) into `_art_inbox/launchers2/v2/<id>/`, following `docs/launcher-notes/painter-routine.md` and `painter-routine-2.md`.
3. `python3 tools/launcherkit/cut.py <ids>` cuts and measures; `identity-sheet.py <ids> --out reports/launchers/<batch>.jpg` draws the gate's sheet.
4. The lead scores the sheet against the ten checks of `docs/LAUNCHER_PIPELINE.md`; pins what the cutter misread in `tools/launcherkit/fixes.json` (ties per frame, seats, a giant's pivot and Granny point); adds the passes to `tools/launcherkit/passed.json`; `cut.py --write-data` ships them to the game. No code changes are needed for a new launcher.

## Log

- **2026-12-23 14:55.** Read the strategy, the gate-six review and the catalogue; made the `launchers` worktree; merged `gate6`.
- **15:03.** Stopped by the owner and restarted (no fault found). The giants helper (`gate3`) was stopped too and left nothing. Merged `main`.
- **15:20.** Wrote the pipeline, the first nine specs and the prompt builder.
- **16:05.** P0a back: The Squirter and Slime Slinger repainted, each one object in every view on the first rig painted from its card; the kit built (cut, identity sheet, data file, unit test). Five launchers passed. Reported the P0 boundary.
- **16:35 to 18:00.** Usage limit; helpers resumed at 18:03.
- **18:25.** The padlock set painted (Gemini), the paper plane's rig repainted from its card, the shark's frames redone.
- **18:50.** The wiring branch done (rig, bands, projectiles, cards, loading, budget rule) and the padlock cut and wired; both merged.
- **19:48.** The giants painted: MEGA CANNON, Castle Crasher and Giraffe Flinger in every view, the two trebuchets with body and arm pictures. Cut, measured, pivots and Granny points pinned. Reported the padlock milestone and the giants gate.
- **20:20 to 23:00.** Usage limit again (the purse painter and the wiring engineer were cut off mid-job; resumed at 23:03).
- **23:05.** Merged `main` (hit-stutter, juice, the Line-Up rework). Wrote the sixteen P1 specs and the key-art plan. The budget job started.

## Other helpers to keep clear of

`band2` (the coded band, `controls/SlingBand.ts`, `rig/bandArt.ts`), `aim2` (`controls/aim/`, `utils/bake.ts`), `music3` (`src/scenes/carnival/music/`), and the cage and padlock files. One Chrome driver at a time: painters run one after another.

## Limits that hold

Funnel names: the plain build is at 119 of 120, add none. `src/*.ts` at most 300 lines (`CarnivalScene.ts` 300, `CarnivalBase.ts` 296, `CarnivalHits.ts` 296, `SlingControl.ts` 298, `waveDirector.ts` 299, `main.ts` 299, `ArcStage.ts` 300: hooks only). tsc, eslint, vitest, build and `npm run budget` before a phase is reported. Never commit `node_modules`.
