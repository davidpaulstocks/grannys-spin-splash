# The Colour-In Tour (`RestoreScene`)

The plan is `docs/FINAL_STRATEGY.md` (sections 2 to 4, Appendix B). This folder is the scene's parts.

## Who owns what

| Folder / file | Owner | What it is |
|---|---|---|
| `restore.data.ts` | lead | every constant of section 3, and `RESTORE_DEPTH` (the layers) |
| `restore.types.ts`, `restorePorts.types.ts` | lead | the contract: `RestoreRun`, `CastMember`, `RestoreEvents`; the twelve ports and `RestoreContext` (re-exported by `restore.types.ts`) |
| `restoreBus.ts` | lead | the typed event bus |
| `restoreKit.ts`, `restoreFrame.ts` | lead | what the scene is made of; start order, frame order, water order |
| `restoreRules.ts` | lead | shared pure rules: `stageMarks`, `maxFadedVisible`, `soakSecondsFor` |
| `restoreRouting.ts`, `restoreLoad.ts`, `restoreDebugHooks.ts` | lead | launch routing, art queue, `window.__restoreDebug` |
| `restoreState.ts` | lead, then lane 8 | the run, place order, band size, which place is done |
| `stubLook.data.ts` | lead | numbers used only by the stubs; deleted with the last stub |
| `wash/` | lane 1 | the colour that stays |
| `hose/` | lane 2 | point and it sprays |
| `cast/` | lane 3 | musicians you colour in |
| `script/` | lane 4 | one thing at a time (the only place a timer may live: `script/beatQueue.ts`) |
| `leader/` | lane 5 | the bandleader's arc |
| `guide/` | lane 6 | one glow, one hand (`guide/stillness*.ts` may also keep a timer) |
| `sound/` | lane 7 | the band grows with the colour |
| `gifts/` | lane 9 | blasters and the brush |
| `travel/` | lane 10 | the bus |
| `opening/` | lane 11 | the gust |
| `twists/` | lane 12 | creatures, Dry-lings, the boss |
| `calm/` | lane 13 | the budget and the feel |
| `row/` | overnight lane B | the freed bandleaders collected at the stage's front edge, and the next place's bubble |

Each module folder holds an `index.ts` exporting one factory (`createWash(ctx)` and so on) and a
working stub (`WashStub.ts` ...). A lane replaces what the factory returns, deletes the stub, and
never touches the kit. Lane 8 also owns `src/types/save.ts`, `src/systems/funnelRestore.ts` and
the restore parts of `src/systems/testSave.ts`.

## The contract rules

1. **Lead-only files are never edited by a helper.** Need a constant? Put it in `<lane>.data.ts` in
   your folder and name it in the hand-back. Need the contract changed? Say so in the hand-back.
2. **Modules meet only through their ports, `ctx.run` and `ctx.bus`.** Never import another lane's
   folder. Read another port through `ctx.ports` from `start()` on, never in a constructor.
3. **Water:** every landing goes out on the bus as `land`. `restoreFrame.routeWater` stamps the
   colour layer, then offers it to `takeWater` in `WATER_ORDER` (twists, gifts, travel, leader,
   cast); the first to return true keeps it. `soakSeconds` already includes soak power.
4. **Frames:** `update(time, delta)` is called in `FRAME_ORDER`, never while paused or during a
   hit-stop (`calm.frozen`). Start in `START_ORDER`; destroy in reverse.
5. **No clock (law 3).** No `delayedCall`, `addEvent`, `setTimeout`, `setInterval` outside
   `script/beatQueue.ts` and `guide/stillness*.ts`; `tests/unit/restoreNoClock.test.ts` enforces
   it. Tweens are fine. A twist that arrives later queues a `Beat` with `afterMs` on `ctx.ports.script`.
6. **Draw at your `RESTORE_DEPTH`.** Bake anything on screen during play (`src/utils/bake.ts`).
7. **No words, numbers or coins on screen** (a new blaster's card is the one exception).
8. **Never import** `concert/teach`, `touch`, `autopilot`, `mercy`, `motion`, `surprise`,
   `events`, `guests`, `variants`, `wallBuy`, `momentum`, `enemy`, or `show/juice`.
9. **Poki:** only the scene calls `startPlay` / `stopPlay` (through `show/showState.ts`, which goes
   through `src/poki.ts`); a module that needs one asks the scene through the contract.

## Checking

`?restore=1` (default) plays this scene; `?restore=0` the Concert; `?restoreplace=kitchen` opens a
place (test-link builds only). In a dev build `window.__restoreDebug` has `state()`,
`soak(seat, seconds)`, `bringBack(seat)`, `finishStage()`, `skipTo(mark)` and `step(ms)`.
