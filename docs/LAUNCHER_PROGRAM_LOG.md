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

| Phase | What | State |
| ----- | ---- | ----- |
| **P0** | Pipeline fix; repairs (The Squirter, Slime Slinger, the paper plane's card); the kit (`tools/launcherkit/`); the giants gate (MEGA CANNON, Castle Crasher, Giraffe Flinger) | running |
| **K** | Key art (added by the coordinator on the owner's request): everything that shows Granny with the old water gun, the Poki square thumbnail first. After P0, before P2 and P3 | queued |
| **P1** | Launchers 1 to 24 painted and wired | queued (specs being written) |
| **P2** | Launchers 25 to 51 | queued |
| **P3** | Launchers 52 to 90 | queued |
| **Eng** | Wiring (cards, reveal, rig frames, projectiles, on-demand loading, scale classes), then payloads (volley, cluster, roller, mega), the area payload for slow engines, engine feel, the two-part rig | queued behind the kit |

## Log

- **2026-12-23 14:55.** Read the strategy, the gate-six review and the catalogue; made the `launchers` worktree; merged `gate6`.
- **15:03.** Stopped by the owner and restarted (no fault found). The giants helper (`gate3`) was stopped too and left nothing: no commit, no picture. The giants are this program's now. Merged `main` (catalogue, Line-Up, HUD, one-padlock cage, gold, hit sounds).
- **15:20.** Wrote the pipeline (`docs/LAUNCHER_PIPELINE.md`), the first nine specs (`tools/launcherkit/specs.json`) and the prompt builder (`tools/launcherkit/prompt.py`). Split the gate-six sheets into one folder a launcher under `_art_inbox/launchers2/v2/` (not in git).

## Other helpers to keep clear of

`band2` (the coded band, `controls/SlingBand.ts`, `rig/bandArt.ts`), `aim2` (`controls/aim/`, `utils/bake.ts`), `music3` (`src/scenes/carnival/music/`), and the cage and padlock files. One Chrome driver at a time: painters run one after another.

## Limits that hold

Funnel names: the plain build is at 119 of 120, add none. `src/*.ts` at most 300 lines (`CarnivalScene.ts` 300, `CarnivalBase.ts` 296, `CarnivalHits.ts` 296, `SlingControl.ts` 298, `waveDirector.ts` 299, `main.ts` 299, `ArcStage.ts` 300: hooks only). tsc, eslint, vitest, build and `npm run budget` before a phase is reported. Never commit `node_modules`.
