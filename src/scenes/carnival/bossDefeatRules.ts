/** Pure rules of a boss's defeat: a freeze, a stagger, then an exit that suits the villain (it falls away, or poofs out). */

import type { Archetype } from './bosses/placeBosses.data';

export type DefeatExit = 'fall' | 'poof';

/** The whole defeat, ms, and how long its freeze and its stagger last. */
export const DEFEAT = {
  totalMs: 2600,
  freezeMs: 260,
  staggerEndMs: 1150,
  /** How many half screens a fall travels, so it leaves the bottom. */
  fallScreens: 1.2,
} as const;

/** Bombers and ringers are heavy and fall away; sprinklers and fanners spin and poof. */
export function exitFor(a: Archetype | undefined): DefeatExit {
  return a === 'sprinkler' || a === 'fanner' ? 'poof' : 'fall';
}

export interface DefeatLook {
  /** Offsets from where the boss stands, px. */
  readonly dx: number;
  readonly dy: number;
  /** Extra spin, radians, and a multiplier on its size. */
  readonly rot: number;
  readonly scale: number;
  readonly alpha: number;
  /** Flash white (the freeze-frame). */
  readonly flash: boolean;
  /** 0 to 1 through the exit (0 before it starts). */
  readonly exitK: number;
}

/** The hit-stop before a Big Win's burst, ms (`reward/bigwin/`): he freezes this long, then is gone. */
export const WON_FREEZE_MS = 140;

/** How he looks `ms` into a Big Win: swollen and still, then nothing (its light is drawn over him). */
export function wonLook(ms: number): DefeatLook {
  const alpha = ms < WON_FREEZE_MS ? 1 : 0;
  return { dx: 0, dy: 0, rot: 0, scale: 1.08, alpha, flash: false, exitK: 0 };
}

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

/** How the beaten boss looks `ms` into its defeat; `fallPx` is how far down a fall travels. */
export function defeatLook(ms: number, exit: DefeatExit, fallPx: number): DefeatLook {
  if (ms < DEFEAT.freezeMs)
    return {
      dx: 0,
      dy: 0,
      rot: 0,
      scale: 1.08,
      alpha: 1,
      flash: Math.floor(ms / 50) % 2 === 0,
      exitK: 0,
    };
  if (ms < DEFEAT.staggerEndMs) {
    const k = clamp01((ms - DEFEAT.freezeMs) / (DEFEAT.staggerEndMs - DEFEAT.freezeMs));
    const decay = 1 - 0.4 * k;
    return {
      dx: Math.sin(ms * 0.07) * 9 * decay,
      dy: 0,
      rot: Math.sin(ms * 0.022) * 0.3 * decay,
      scale: 1 + 0.05 * Math.sin(ms * 0.03),
      alpha: 1,
      flash: false,
      exitK: 0,
    };
  }
  const k = clamp01((ms - DEFEAT.staggerEndMs) / (DEFEAT.totalMs - DEFEAT.staggerEndMs));
  if (exit === 'fall')
    return {
      dx: k * 40,
      dy: k * k * fallPx,
      rot: k * 3.4,
      scale: 1 - 0.15 * k,
      alpha: 1,
      flash: false,
      exitK: k,
    };
  const swell = 1 + 0.25 * Math.sin(Math.min(1, k * 2) * Math.PI);
  return {
    dx: 0,
    dy: -k * 30,
    rot: k * 9,
    scale: Math.max(0, swell * (1 - k * k)),
    alpha: k > 0.9 ? (1 - k) * 10 : 1,
    flash: false,
    exitK: k,
  };
}
