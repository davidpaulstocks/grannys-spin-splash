/** The numbers of each wave of the ladder (pure, unit-tested): pace, count and toughness rise through a round and with every lap. */

import {
  LOOP_HARDER,
  MAX_ALIVE_FIRST,
  MAX_ALIVE_LAST,
  SPAWN_GAP_FIRST_MS,
  SPAWN_GAP_LAST_MS,
  WAVE_BURST_BASE,
  WAVES_PER_ROUND,
} from '../carnival.data';
import type { FlowPhase } from './WaveFlow';
import type { WaveTheme } from './waveThemes.data';

export interface WaveSpec {
  /** 1-based, counted across rounds. */
  readonly wave: number;
  readonly round: number;
  /** 1 to WAVES_PER_ROUND. */
  readonly inRound: number;
  /** Multiplies target speed. */
  readonly speedScale: number;
  /** Multiplies hit points (rounded up). */
  readonly hpScale: number;
  readonly spawnGapMs: number;
  readonly maxAlive: number;
  /** Targets thrown in at the wave's first instant. */
  readonly burst: number;
}

/** Where the wave stands, for the show that draws its beats. */
export interface WaveStage {
  readonly wave: number;
  readonly round: number;
  readonly inRound: number;
  readonly phase: FlowPhase;
  readonly phaseMs: number;
  readonly phaseLen: number;
  readonly theme: WaveTheme;
  readonly next: WaveTheme | null;
  readonly quota: number;
  readonly thrown: number;
}

/** The spec of global wave `wave` (1-based). */
export function waveSpec(wave: number): WaveSpec {
  const round = Math.floor((wave - 1) / WAVES_PER_ROUND);
  const inRound = ((wave - 1) % WAVES_PER_ROUND) + 1;
  const t = (inRound - 1) / (WAVES_PER_ROUND - 1);
  const harder = 1 + LOOP_HARDER * round;
  const lerp = (a: number, b: number): number => a + (b - a) * t;
  return {
    wave,
    round,
    inRound,
    speedScale: (1 + 0.12 * (inRound - 1)) * (1 + 0.15 * round),
    hpScale: harder,
    spawnGapMs: lerp(SPAWN_GAP_FIRST_MS, SPAWN_GAP_LAST_MS) / harder,
    maxAlive: Math.round(lerp(MAX_ALIVE_FIRST, MAX_ALIVE_LAST) * Math.min(1.25, harder)),
    burst: WAVE_BURST_BASE + inRound + round,
  };
}

/** What the scene tells the director each frame. */
