/**
 * The Breakthrough funnel (docs/BREAKTHROUGH_STRATEGY.md section 10, E1 to E3): every event the six
 * lanes may emit, as named functions with short fixed names (Poki never forgets a name). Lanes call
 * these and never invent a name. Moments worth reading per arm are tagged with the four factors'
 * arms: `exp/<factor>-<arm>/<category>-<what>`. The total of distinct names is kept under
 * `MAX_EVENT_NAMES` by a test.
 */

import * as poki from '../poki';
import { BT_EXPERIMENTS } from './experiments.data';
import { btArmOf } from './btFactors';

/** The most distinct event names this build may emit (the budget of E1). */
export const MAX_EVENT_NAMES = 120;
/** Loops that report `loop/<kind>/start|complete`: long open loops only. */
export const LOOP_KINDS = ['fuse', 'sheet', 'boss', 'curtain', 'egg'] as const;
/** Props that report `prop/<id>/start`. */
export const PROP_IDS = ['ball', 'jar', 'pigeon', 'hoop', 'duck', 'seesaw'] as const;
/** The idle ladder's rungs, seconds. */
export const IDLE_RUNGS = [3, 5, 9, 13] as const;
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
  for (const def of BT_EXPERIMENTS) {
    poki.measure('exp', `${def.name}-${btArmOf(def)}`, `${category}-${what}`);
  }
}

/** Reports each factor's arm once a session: `exp/<factor>/<arm>`. */
const _dealt = new Set<string>();
export function reportBreakthroughArms(): void {
  for (const def of BT_EXPERIMENTS) {
    if (_dealt.has(def.name)) continue;
    _dealt.add(def.name);
    poki.measure('exp', def.name, btArmOf(def));
  }
}

/** Live play reached a survival mark: `exp/<factor>-<arm>/alive-<seconds>` (E2). */
export function aliveMark(seconds: number): void {
  tagged('alive', String(seconds));
}

/** Whether the player can hear, read at 10 s of live play: `audio/10s/on|off`. */
export function audioState(heard: 'on' | 'off'): void {
  poki.measure('audio', '10s', heard);
}

/** The session's first input, by kind: `input/first/move|press|touch`. */
export function firstInput(kind: InputKind): void {
  poki.measure('input', 'first', kind);
}

/** An idle rung fired (3, 5, 9 or 13 s of stillness): `idle/<s>/start`. */
export function idleRung(seconds: (typeof IDLE_RUNGS)[number]): void {
  poki.measure('idle', String(seconds), 'start');
}

/** The nth gong used this session, capped: `gong/<1|2|3>/start`. */
export function gongUsed(n: number): void {
  poki.measure('gong', String(Math.min(COUNT_CAP, Math.max(1, n))), 'start');
}

/** The pointer headed out of the game and whether anything turned it: `exit/intent/start|complete`. */
export function exitIntent(phase: Phase): void {
  poki.measure('exit', 'intent', phase);
}

/** The thief crossed from one round into the next: `seam/1/start|complete`. */
export function seamCrossing(phase: Phase): void {
  poki.measure('seam', '1', phase);
}

/** A long loop opened or closed: `loop/<kind>/start|complete`. */
export function loopEvent(kind: LoopKind, phase: Phase): void {
  poki.measure('loop', kind, phase);
}

/** A hidden critter was found, the nth, capped: `find/<1|2|3>/start`. */
export function findFound(n: number): void {
  poki.measure('find', String(Math.min(COUNT_CAP, Math.max(1, n))), 'start');
}

/** A prop was used: `prop/<id>/start`. */
export function propUsed(id: PropId): void {
  poki.measure('prop', id, 'start');
}

/** The pace band a pace falls in. */
export function tempoBandFor(pace: number): 'slow' | 'mid' | 'fast' {
  if (pace < TEMPO_BAND_EDGES[0]) return 'slow';
  return pace >= TEMPO_BAND_EDGES[1] ? 'fast' : 'mid';
}

/** The player's pace at 30 s of live play, the covariate that says who is who: `tempo/<band>/at30`. */
export function tempoAt30(pace: number): void {
  poki.measure('tempo', tempoBandFor(pace), 'at30');
}
