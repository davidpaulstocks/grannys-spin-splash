/**
 * The Breakthrough funnel (docs/BREAKTHROUGH_STRATEGY.md section 10, E1 to E3): every event the six
 * lanes may emit, as named functions with short fixed names (Poki never forgets a name). Lanes call
 * these and never invent a name. Moments worth reading per arm are tagged with the four factors'
 * arms: `exp/<factor>-<arm>/<category>-<what>`. The total of distinct names is kept under
 * `MAX_EVENT_NAMES` by a test.
 */

import * as poki from '../poki';
import { BT_EXPERIMENTS, BT_TEST } from './experiments.data';
import { btArmOf } from './btFactors';
import { TEST_LINKS_ENABLED } from './testSave';

/** The most distinct event names this build may emit (the budget of E1). */
export const MAX_EVENT_NAMES = 120;
/**
 * Loops that report `loop/<kind>/start|complete`: long open loops only. Only what the code really
 * calls is listed (the `boss` and `curtain` loops, the `jar` and `pigeon` props and the 9 and 13 s
 * idle rungs were reserved and never built; their names went to the verb's events, `funnelVerb.ts`).
 */
/** (`egg` was retired 2026-12-26 for the charged blast's `charge/hold/start`, `chargeFunnel.ts`.) */
export const LOOP_KINDS = ['fuse', 'sheet'] as const;
/** Props that report `prop/<id>/start`. */
export const PROP_IDS = ['ball', 'hoop', 'duck', 'seesaw'] as const;
/** The idle ladder's rungs, seconds (the ladder still runs; the funnel no longer names them, see `stillMark`). */
export const IDLE_RUNGS = [3, 5] as const;
/** The first input kinds. */
export const INPUT_KINDS = ['move', 'press', 'touch'] as const;
/** Gong and find counts above this share one name (`3` means three or more). */
export const COUNT_CAP = 3;
/** Pace below the first is `slow`, at or above the second `fast`, else `mid`. */
export const TEMPO_BAND_EDGES: readonly [number, number] = [0.85, 1.2];

export type LoopKind = (typeof LOOP_KINDS)[number];
export type PropId = (typeof PROP_IDS)[number];
export type InputKind = (typeof INPUT_KINDS)[number];
export type Phase = 'start' | 'complete';

/** Reports a moment tagged with every Breakthrough factor's arm: `exp/open-on/alive-15` and so on. */
export function tagged(category: string, what: string): void {
  if (!TEST_LINKS_ENABLED) return; // a plain build deals no factor: these names would all carry the same number
  for (const def of BT_EXPERIMENTS) {
    poki.measure('exp', `${def.name}-${btArmOf(def)}`, `${category}-${what}`);
  }
}

/** Reports each factor's arm once a session: `exp/<factor>/<arm>`. Silent since 2026-12-28 where nothing is dealt (a plain build): the four names carried the same number. */
const _dealt = new Set<string>();
export function reportBreakthroughArms(): void {
  if (!TEST_LINKS_ENABLED && !BT_TEST) return;
  for (const def of BT_EXPERIMENTS) {
    if (_dealt.has(def.name)) continue;
    _dealt.add(def.name);
    poki.measure('exp', def.name, btArmOf(def));
  }
}

/** Live play reached a survival mark: `alive/<seconds>/start`, from the session-long clock (docs/PFT_PASS_PLAN section 5). */
export function aliveMark(seconds: number): void {
  poki.measure('alive', String(seconds), 'start');
}

/** The first time 3 s passed with no shot in a kind of phase: `still/<phase>/start`. */
export function stillMark(phase: string): void {
  poki.measure('still', phase, 'start');
}

/** The page went away (best effort), in this phase: `leave/<phase>/start` (a lent launcher's few seconds are part of the wave they are in). */
export function leaveMark(phase: string): void {
  poki.measure('leave', phase === 'lent' ? 'wave' : phase, 'start');
}

/** The lent launcher's gift popped (`start`) or its 12 s played out (`complete`): `lend/1/<phase>`. */
export function lendEvent(_phase: Phase): void {
  // Retired 2026-12-26 (`LEND_ON` is false: never sent); its two names went to `feat/...`.
}

/** Whether the player can hear, read at 10 s of live play: `audio/10s/on|off`. */
export function audioState(_heard: 'on' | 'off'): void {
  // Retired 2026-12-28: `env/sound/on|off` reads it a second after the first press.
}

/** The session's first input, by kind: `input/first/move|press|touch`. */
export function firstInput(kind: InputKind): void {
  poki.measure('input', 'first', kind);
}

/** An idle rung fired. Not reported any more (the names `idle/3` and `idle/5` were given up for `still/<phase>`); kept so callers compile. */
export function idleRung(_seconds: (typeof IDLE_RUNGS)[number]): void {
  // deliberately silent
}

/** The pointer headed out of the game and whether anything turned it: `exit/intent/start|complete`. */
export function exitIntent(phase: Phase): void {
  if (phase === 'start') poki.measure('exit', 'intent', phase);
}

/** The thief crossed from one round into the next: `seam/1/start|complete`. */
export function seamCrossing(_phase: Phase): void {
  // Retired 2026-12-26 (the thief sits out under `win`: never sent in play); its names went to `feat/...`.
}

/** A long loop opened or closed: `loop/<kind>/start|complete`. */
export function loopEvent(_kind: LoopKind, _phase: Phase): void {
  // Retired 2026-12-26 (fuse is a static fixture, off: never sent); its four names went to `feat/...`.
}

/** A hidden critter was found, the nth, capped: `find/<1|2|3>/start`. */
export function findFound(_n: number): void {
  // Retired 2026-12-28: never read; its three names went to `hold` and `env/...`.
}

/** A prop was used: `prop/<id>/start`. */
export function propUsed(_id: PropId): void {
  // Retired 2026-12-28: never read; its four names went to `hold` and `env/...`.
}

/** The pace band a pace falls in. */
export function tempoBandFor(pace: number): 'slow' | 'mid' | 'fast' {
  if (pace < TEMPO_BAND_EDGES[0]) return 'slow';
  return pace >= TEMPO_BAND_EDGES[1] ? 'fast' : 'mid';
}

/** The player's pace at 30 s of live play, the covariate that says who is who: `tempo/<band>/at30`. */
export function tempoAt30(_pace: number): void {
  // Retired 2026-12-28: never read; its three names went to `hold` and `env/...`.
}
