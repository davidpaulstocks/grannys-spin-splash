/** A wave in progress (its launches, previews and score) and how an early one is opened. */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../../../config';
import { EARLY_WAVE_HIT_SCALE, EARLY_WAVE_SPACING_MS } from '../early/early.data';
import { earlyWaveNotes, earlyWaves } from '../early/earlyScript';
import type { Launch } from './flyerRules';
import { waveNotes } from './flyerRules';
import { ghostDots } from './waveGhosts';

const GHOST_DOTS = 5;
const GHOST_DOTS_LOW = 2;

export interface Wave {
  readonly launches: readonly Launch[];
  readonly startedAt: number;
  readonly ghosts: Phaser.GameObjects.Image[][];
  readonly notes: number;
  spawned: number;
  hit: number;
  dudHits: number;
  combo: { count: number; lastAt: number };
  treatSent: boolean;
}

/** The settings of an early wave in the Garden's first minutes, or undefined for an ordinary one. */
export function openingFor(
  placeIndex: number,
  sent: number,
  playMs: number,
): { notes: number; spacingMs: number; hitScale: number } | undefined {
  if (!earlyWaves(placeIndex, playMs)) return undefined;
  return {
    notes: earlyWaveNotes(placeIndex, sent, waveNotes(placeIndex)),
    spacingMs: EARLY_WAVE_SPACING_MS,
    hitScale: EARLY_WAVE_HIT_SCALE,
  };
}

/** A fresh wave over `launches`, started at `now`; an early one brings no treat of its own (the ladder's is the first minutes' one). */
export function openWave(
  scene: Phaser.Scene,
  launches: readonly Launch[],
  now: number,
  early: boolean,
): Wave {
  const dots = LOW_POWER ? GHOST_DOTS_LOW : GHOST_DOTS;
  return {
    launches,
    startedAt: now,
    ghosts: launches.map((l) => ghostDots(scene, l, dots)),
    notes: launches.filter((l) => l.kind === 'lob').length,
    spawned: 0,
    hit: 0,
    dudHits: 0,
    combo: { count: 0, lastAt: Number.NEGATIVE_INFINITY },
    treatSent: early,
  };
}
