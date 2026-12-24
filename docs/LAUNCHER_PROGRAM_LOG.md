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

| Phase | What | State (2026-12-24, 06:00) |
| ----- | ---- | ----- |
| **P0** | Pipeline fix; repairs (The Squirter, Slime Slinger, the paper plane); the kit (`tools/launcherkit/`); the giants gate (MEGA CANNON, Castle Crasher, Giraffe Flinger) | **Done and merged to main.** |
| **Padlock** | The premium padlock set, cut and wired (the owner: "super cheap") | **Done and merged to main** (`docs/PADLOCK_ART.md`) |
| **Wiring** | New art in play: rig frames at class sizes, no band where the machine has none, painted projectiles, cards in the Line-Up, prize and gold bar; the giants (tiny Granny, the two-part arm that turns or tilts, the shot held in the cup) | **Done and merged** (branch `lwire`, three rounds). Round four running: the eight launchers of P1a and P1b seen in play, a giant's full size on 16:9, the crossing stub, the sound at the held shot's leaving |
| **Purse** | The treasure-chest gold purse set (`docs/PURSE_ART.md`) | **Painted and cut** (`public/sprites/ui/purse/`, twelve pictures, on demand; `src/scenes/carnival/purse/purseArt.data.ts`). Putting it on screen is an economy helper's job |
| **Budget** | Give back 150 KB or more of start-up download | **Done**: 5.68 MB initial, 2.32 MB under the cap (measured 2026-12-24 05:51 on the merged tree) |
| **K** | Key art (`docs/KEY_ART.md`) | **Done**: `thumbnails/thumbnail-square-launcher-A.png` (first choice) and `-B.png`, both loading pictures repainted with the slingshot. Nothing uploaded to Poki: the coordinator decides |
| **Badges** | The eleven medals and the pass's rank of `docs/CARNIVAL_PROGRESS_REWARDS_STRATEGY.md` as painted pictures | After P1, and only with the progress engineer's sizes |
| **P1** | Launchers 1 to 24 painted and wired | **16 of 24 live** (1 to 14, 23, 24). P1-c painting now; P1-d next |
| **P2** | Launchers 25 to 51 | 1 live (38, the Giraffe Flinger); all designed |
| **P3** | Launchers 52 to 90 | All designed |
| **Eng** | Payloads | **Built behind the arm `pay`, off by default** (branch `lpay`, merged): every payload flies by time, volley, cluster, roller and mega throw their own way, and the twelve slow engines without an area payload hit wide. `?arm=pay:on` in a test-link build. Not on by default until it has been played on a phone (see the log, 05:50) |

All ninety launchers are designed in `tools/launcherkit/specs.json` (`python3 tools/launcherkit/prompt.py list`).

## The Chrome queue (one driver at a time)

1. P1-c (running since 05:50): `teddy_blaster`, `stapler_squirter`, `tea_kettle_torrent`, `soaker3000`, projectile sheet 05.
2. P1-d: `windup_zapper`, `cricket_bat_blaster` (two-part arm), `goal_getter` (its net is its band), `strike_popper`, projectile sheet 06.
3. P2 in batches of four in ladder order (25 `triceratops_tank` onward; the seven launchers a child designed attach `_anchors/kid-<id>.jpeg`).
4. P3 the same way; the medal set when the progress engineer has given sizes.

A batch of four takes a painter about a hundred minutes in the Gemini app (about 37 pictures: two card tries, the navy-outline repair, rig a from the card, frames b and c as edits, one projectile sheet). Flow has not been needed since the thumbnail.

## How a batch goes (so anyone can pick it up)

1. The lead writes the specs (`tools/launcherkit/specs.json`); `python3 tools/launcherkit/prompt.py list` shows what is designed and what has passed.
2. A painter (one Chrome driver) paints card, rig a, b, c (and parts for a giant) into `_art_inbox/launchers2/v2/<id>/`, following `docs/launcher-notes/painter-brief.md` and the routines beside it (`painter-routine.md` to `painter-routine-4.md`, newest last).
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
- **2026-12-24 00:10.** The purse set cut (twelve pictures, on demand), the start-up diet merged (2.03 MB of headroom), the loading pictures and two square thumbnails made, the trebuchets' arms swinging in play. All ninety launchers designed.
- **00:50.** P1-a painted (Splash Jr, Hydro Blaster, Snowball Slinger, Popcorn Popper). The usage limit cut the payload engineer off.
- **04:02.** Resumed. Merged `main` (24f15193) and `lwire` (the tilted swing, the held shot). P1-a cut, gated and passed: thirteen live. The prompt builder learned P1-a's lessons (the navy outline spelled out, a pump's side grips, where a handle rests, room above a spring).
- **05:50.** P1-b painted (Bowling Ball Blaster, Whistle Blaster, Cocoa Cannon, Spin Cycle Soaker), cut, gated and passed: seventeen live. The payload branch merged (`pay` arm, off by default). On the merged tree: tsc clean, 376 test files and 4,658 tests pass, build made, 2.32 MB under the cap. What the payload engineer found and I have not settled: with the arm on OMEGA SOAKER pops more a second than the Macaron Blaster above it, and neighbours on the ladder differ by more than 15% in 30 pairs (36 with the arm off), because payloads and engines alternate by design: a catalogue question for the balance pass, listed pair by pair in `tests/unit/paySlowWide.test.ts`.
- **06:05.** The coordinator found two files over 300 lines after merging: `CarnivalFire.ts` (319: two engineers had counted only lines with code) and the generated `newArt.data.ts` (346 at seventeen launchers, and it would have reached about 1,700). Fixed: the fire file's bolt pool, sweep and aim settling moved to three small tested modules (277 lines); the art data is now a table of one row a launcher read by `newArtTable.ts` (34 lines today, about 110 at ninety); a test holds every file under `src/` to the rule.

## Other helpers to keep clear of

`band2` (the coded band, `controls/SlingBand.ts`, `rig/bandArt.ts`), `aim2` (`controls/aim/`, `utils/bake.ts`), `music3` (`src/scenes/carnival/music/`), and the cage and padlock files. One Chrome driver at a time: painters run one after another.

## Limits that hold

Funnel names: the plain build is at 119 of 120, add none. `src/*.ts` at most 300 lines, counted as `wc -l` counts them, blank lines and comments included (`tests/unit/fileLength.test.ts` now holds the whole of `src/` to it, after two files slipped past on a count of code lines; `CarnivalFire.ts` is 277 since its bolt pool, its sweep and its aim settling moved to `controls/boltPool.ts`, `boltSweep.ts` and `shotAim.ts`) (`CarnivalScene.ts` 300, `CarnivalBase.ts` 296, `CarnivalHits.ts` 296, `SlingControl.ts` 298, `waveDirector.ts` 299, `main.ts` 299, `ArcStage.ts` 300: hooks only). tsc, eslint, vitest, build and `npm run budget` before a phase is reported. Never commit `node_modules`.
