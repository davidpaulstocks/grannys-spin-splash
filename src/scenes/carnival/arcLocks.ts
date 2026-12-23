/** Hangs the cage's padlocks on its bars each frame: the ones still shut, the lit one pulsing gold. */

import type Phaser from 'phaser';

import {
  CAGE_ASPECT,
  PADLOCK_HEIGHT_SHARE,
  PADLOCK_X_SHARES,
  PADLOCK_Y_SHARE,
  VISIBLE_LOCK,
} from './arc.data';
import { CAGE } from './carnival.data';

export interface LockFrame {
  readonly broken: number;
  readonly lit: number;
  readonly caged: boolean;
  /** The cage's middle x and y, its drawn height and the story's age (s). */
  readonly x: number;
  readonly y: number;
  readonly hh: number;
  readonly age: number;
  /** Size multiplier of the lit lock (the one big final padlock), default 1. */
  readonly litBoost?: number;
}

/** How much bigger the lit lock is drawn once the cage has the stage (the final padlock). */
export function litBoostFor(focusK: number): number {
  return focusK > 0.5 ? CAGE.finalLockBoost : 1;
}

export function placeLocks(
  locks: readonly (Phaser.GameObjects.Image | null)[],
  f: LockFrame,
): void {
  locks.forEach((l, i) => {
    if (!l || i < f.broken) return;
    l.setVisible(f.caged && i === VISIBLE_LOCK);
    l.setPosition(
      f.x + ((PADLOCK_X_SHARES[i] ?? 0.5) - 0.5) * f.hh * CAGE_ASPECT,
      f.y - f.hh / 2 + f.hh * PADLOCK_Y_SHARE,
    );
    const lit = i === f.lit;
    const base = ((f.hh * PADLOCK_HEIGHT_SHARE) / l.height) * (lit ? (f.litBoost ?? 1) : 1);
    l.setScale(base * (lit ? 1.12 + 0.14 * Math.sin(f.age * CAGE.pulseHz * 6.28) : 1));
    if (lit) l.setTint(0xffe27a).setAngle(Math.sin(f.age * 40) * 4);
    else l.clearTint().setAngle(0);
  });
}
