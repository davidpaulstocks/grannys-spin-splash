/**
 * The look lock at run time. A world's look (the 3D stage with its models, or the painted one) is decided ONCE, under the loading
 * curtain, before the first visible frame: the curtain stays up until the stage is drawn and its first bodies stand, up to the ceiling,
 * after which the world starts in the painted look and stays there. A slow device never takes the 3D away mid-world: the tier it wants
 * is kept for the next world (`deferTier`), and the slow gears (`src/slowgear`) lighten the picture without changing the look.
 */

import { featureOn } from '../systems/featureSwitch';
import { say } from '../look3d/look3d';
import { setDebugHook } from '../utils/debugHook';
import { takeFall } from '../slowfight/fallen';
import { gearSafe } from '../slowgear/slowGear';
import { keepTier } from '../r3d/quality/tierNow';
import type { Tier } from '../r3d/quality/quality.data';
import { LOOK_LOCK_ON } from './lookLock.data';
import { floorTier, lowestTier, settled, type LookPhase } from './lookLockRules';

export const lookLockOn = (): boolean => featureOn('looklock', LOOK_LOCK_ON);

let phase: LookPhase = 'off';
let revealed: (() => void) | null = null;
let whenOpen: Promise<void> = Promise.resolve();
const painters: (() => void)[] = [];
let deferred: Tier | null = null;
let ticket = 0;
/** The world being decided, for the console. */
let world = '';

/** Which world built this session this is (1 the first). */
export const lookWorld = (): number => ticket;

/** The current world's look phase. */
export const lookPhase = (): LookPhase => phase;

/** A world is being built: its look is to be decided; steps kept for it are taken now, under the curtain. */
export function beginLook(place = ''): number {
  world = place;
  painters.length = 0;
  ticket++;
  deferredApply();
  takeFall(); // a phone owed the painted look has it from this world on
  gearSafe();
  if (!lookLockOn()) {
    phase = 'off';
    whenOpen = Promise.resolve();
    return ticket;
  }
  phase = 'pending';
  whenOpen = new Promise((r) => (revealed = r));
  return ticket;
}

/** Resolves when the stage is drawn with its first bodies standing (or the world has settled on the paintings). */
export const whenLookReady = (): Promise<void> => whenOpen;

/** The stage is drawn, shown and its first bodies stand: the curtain may go. */
export function stageOpened(): void {
  revealed?.();
  revealed = null;
}

/** A 3D part that must go if the world settles on the paintings (the stage, the launcher's overlay). */
export function onPainted(fn: () => void): void {
  painters.push(fn);
}

/** The world's look is decided, once (`of`: the world it was asked for, so a late timer of an earlier world decides nothing). `painted` takes every 3D part of the world away, for this world only. */
export function settleLook(to: 'stage' | 'painted', of: number = ticket, why = ''): void {
  if (of !== ticket) return;
  const next = settled(phase, to);
  if (next === phase) return;
  phase = next;
  say(`${world}: ${to === 'stage' && !why ? '3D' : 'painted'}${why ? ` (${why})` : ''}`); // (`why` with 'stage': the launcher alone is 3D)
  if (to === 'painted') for (const p of painters.splice(0)) p();
  stageOpened();
}

/** A slow phone gives the 3D up behind the shut curtain (`src/slowfight/paintFall.ts`, the only caller): every 3D part goes, and the world is the painted one. */
export function dropLook(): void {
  if (phase !== 'stage') return;
  phase = 'painted';
  for (const p of painters.splice(0)) p();
}

/** The watch wants `t` for the picture; with the lock on it waits for the next world. False when the lock is off (the caller steps now). */
export function deferTier(t: Tier): boolean {
  if (!lookLockOn()) return false;
  deferred = lowestTier(deferred, floorTier(t, true));
  return true;
}

function deferredApply(): void {
  if (!deferred) return;
  const t = deferred;
  deferred = null;
  keepTier(t);
}

setDebugHook('__lookLock', () => ({ phase, ticket, deferred }));

/** Forgets the session (tests). */
export function resetLook(): void {
  phase = 'off';
  revealed = null;
  whenOpen = Promise.resolve();
  painters.length = 0;
  deferred = null;
}
