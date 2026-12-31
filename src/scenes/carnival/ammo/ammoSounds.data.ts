/**
 * The sound of every boss's throw and of every kind of pop, as recipes for the small synth in
 * ammoSound.ts (oscillators and filtered noise, no download). A voice is
 * [wave, from Hz, to Hz, seconds, level, start s]; a noise voice is
 * ['noise', filter, from Hz, to Hz, seconds, level, start s]. Levels are kept low: a volley plays
 * several, under the band. Nobody has heard these; they are measured, not judged (the tests hold
 * each one short, quiet and different from every other).
 */

import type { PopId } from './ammo.types';
import type { AmmoId } from './bossAmmo.data';

export type Wave = 'sine' | 'triangle' | 'square' | 'sawtooth';
export type Band = 'lowpass' | 'bandpass' | 'highpass';
export type Tone = readonly [Wave, number, number, number, number, number?];
export type Hiss = readonly ['noise', Band, number, number, number, number, number?];
export type Recipe = readonly (Tone | Hiss)[];

/** What each boss's throw sounds like. */
export const THROW_SOUND: Readonly<Record<AmmoId | 'bomb', Recipe>> = {
  // A hollow thonk and two caws.
  crow_bar: [
    ['triangle', 220, 110, 0.18, 0.11],
    ['sawtooth', 620, 480, 0.12, 0.05, 0.05],
    ['sawtooth', 560, 430, 0.12, 0.05, 0.2],
  ],
  // A pan's ring and a swish.
  chef: [
    ['square', 1240, 1180, 0.22, 0.05],
    ['sine', 1870, 1800, 0.3, 0.05],
    ['noise', 'bandpass', 900, 2400, 0.18, 0.06],
  ],
  // A ratchet winding up.
  rivet: [
    ['sawtooth', 90, 180, 0.3, 0.08],
    ['square', 45, 45, 0.3, 0.05],
    ['noise', 'highpass', 3000, 5000, 0.1, 0.04, 0.2],
  ],
  // Four clicks of chattering teeth and a spring.
  jack: [
    ['square', 700, 700, 0.03, 0.07],
    ['square', 800, 800, 0.03, 0.07, 0.06],
    ['square', 900, 900, 0.03, 0.07, 0.12],
    ['square', 1000, 1000, 0.03, 0.07, 0.18],
    ['sine', 300, 600, 0.2, 0.06, 0.1],
  ],
  // A whoosh of fire and a two-note ta-da.
  grimm: [
    ['noise', 'bandpass', 400, 1800, 0.35, 0.09],
    ['sawtooth', 392, 392, 0.1, 0.05],
    ['sawtooth', 523, 523, 0.18, 0.05, 0.1],
  ],
  // A disco zap and two sparkles.
  glitter: [
    ['sine', 1800, 600, 0.2, 0.07],
    ['sine', 2400, 2400, 0.06, 0.05, 0.08],
    ['sine', 3200, 3200, 0.06, 0.04, 0.16],
  ],
  // Two knocks of wood on wood.
  gutter: [
    ['triangle', 520, 300, 0.09, 0.1],
    ['triangle', 660, 380, 0.09, 0.08, 0.09],
    ['noise', 'lowpass', 800, 300, 0.12, 0.05],
  ],
  // Paper: fwip.
  shred: [
    ['noise', 'highpass', 2500, 6000, 0.16, 0.07],
    ['sine', 900, 1500, 0.12, 0.04],
  ],
  // A whistle's peep and the thump of a kick.
  referee: [
    ['sine', 2900, 3100, 0.16, 0.06],
    ['sine', 3050, 2950, 0.16, 0.04],
    ['sine', 160, 60, 0.16, 0.12, 0.12],
  ],
  // A bat's swish and a knock.
  howzat: [
    ['noise', 'bandpass', 700, 2200, 0.2, 0.07],
    ['triangle', 380, 240, 0.08, 0.1, 0.16],
  ],
  // An engine's vroom and a honk.
  rev: [
    ['sawtooth', 70, 190, 0.35, 0.09],
    ['square', 35, 95, 0.35, 0.05],
    ['square', 440, 440, 0.12, 0.04, 0.25],
  ],
  // Chuff, chuff and a steam whistle.
  cinder: [
    ['noise', 'lowpass', 600, 200, 0.14, 0.1],
    ['noise', 'lowpass', 600, 200, 0.14, 0.08, 0.16],
    ['sine', 1180, 1240, 0.22, 0.04, 0.1],
  ],
  // A ricochet's falling ping.
  bart: [
    ['sine', 2200, 900, 0.3, 0.07],
    ['triangle', 3300, 1300, 0.2, 0.03],
  ],
  // Splort.
  sultan: [
    ['sine', 240, 90, 0.18, 0.11],
    ['noise', 'lowpass', 1200, 300, 0.2, 0.06],
    ['sine', 500, 180, 0.1, 0.05, 0.12],
  ],
  // Ook-ook and a whip of air.
  grumbo: [
    ['sawtooth', 200, 320, 0.1, 0.07],
    ['sawtooth', 320, 200, 0.12, 0.07, 0.1],
    ['noise', 'bandpass', 1000, 3000, 0.12, 0.05, 0.2],
  ],
  // A falling roar.
  rumble: [
    ['sawtooth', 110, 60, 0.4, 0.09],
    ['noise', 'lowpass', 500, 150, 0.4, 0.08],
    ['square', 55, 40, 0.4, 0.04],
  ],
  // Shing: a rising glint.
  baronfin: [
    ['sine', 2600, 3400, 0.18, 0.05],
    ['noise', 'highpass', 4000, 7000, 0.14, 0.05],
    ['sine', 1300, 1700, 0.18, 0.03],
  ],
  // A sonar ping, its echo and the rush of water.
  madmine: [
    ['sine', 1400, 1400, 0.25, 0.07],
    ['sine', 1400, 1400, 0.2, 0.03, 0.22],
    ['noise', 'bandpass', 300, 900, 0.3, 0.05],
  ],
  // A heave and the clank of iron.
  cutlass: [
    ['triangle', 150, 90, 0.2, 0.11],
    ['square', 820, 780, 0.12, 0.04, 0.12],
    ['sine', 1230, 1200, 0.2, 0.04, 0.12],
  ],
  // Blub, blub, zap.
  gloom: [
    ['sine', 300, 600, 0.08, 0.08],
    ['sine', 400, 800, 0.08, 0.07, 0.09],
    ['sawtooth', 1200, 300, 0.2, 0.04, 0.16],
  ],
  // A rocket's burn and a clank.
  clank: [
    ['noise', 'bandpass', 500, 2500, 0.3, 0.08],
    ['square', 300, 280, 0.08, 0.06],
    ['sine', 900, 880, 0.15, 0.04],
  ],
  // Woo-ooo.
  boohoo: [
    ['sine', 520, 780, 0.2, 0.07],
    ['sine', 780, 420, 0.25, 0.07, 0.2],
    ['sine', 526, 786, 0.2, 0.03],
  ],
  // The whump of packed snow.
  grizzle: [
    ['noise', 'lowpass', 900, 200, 0.22, 0.11],
    ['sine', 130, 70, 0.2, 0.09],
  ],
  // A honk and a slide over ice.
  fang: [
    ['square', 330, 290, 0.14, 0.06],
    ['square', 392, 340, 0.14, 0.05, 0.02],
    ['noise', 'bandpass', 1500, 500, 0.25, 0.05, 0.12],
  ],
  // Wooo-oop: a flying saucer's warble and a rising blip.
  zorp: [
    ['sine', 420, 980, 0.18, 0.07],
    ['sine', 980, 520, 0.18, 0.06, 0.18],
    ['triangle', 1500, 2600, 0.1, 0.04, 0.32],
  ],
  // A fuse's hiss and a thup.
  bomb: [
    ['noise', 'highpass', 3000, 5000, 0.2, 0.05],
    ['sine', 200, 120, 0.12, 0.09],
  ],
};

/** What each kind of pop sounds like when water knocks a missile down. */
export const POP_SOUND: Readonly<Record<PopId, Recipe>> = {
  squash: [
    ['sine', 300, 80, 0.16, 0.12],
    ['noise', 'lowpass', 1500, 300, 0.14, 0.07],
  ],
  clang: [
    ['square', 1500, 1480, 0.25, 0.05],
    ['sine', 2250, 2230, 0.3, 0.05],
    ['sine', 3170, 3150, 0.2, 0.03],
  ],
  boing: [
    ['sine', 180, 520, 0.12, 0.1],
    ['sine', 520, 260, 0.2, 0.08, 0.12],
  ],
  poof: [
    ['noise', 'lowpass', 2500, 400, 0.22, 0.1],
    ['sine', 500, 900, 0.1, 0.04],
  ],
  crack: [
    ['noise', 'highpass', 1500, 4000, 0.07, 0.1],
    ['triangle', 240, 120, 0.12, 0.08],
  ],
  pfff: [
    ['noise', 'bandpass', 3000, 600, 0.4, 0.08],
    ['sine', 700, 200, 0.4, 0.04],
  ],
  splat: [
    ['noise', 'lowpass', 1800, 250, 0.2, 0.1],
    ['sine', 220, 70, 0.14, 0.09],
  ],
  tinkle: [
    ['sine', 2400, 2400, 0.08, 0.06],
    ['sine', 3000, 3000, 0.08, 0.05, 0.05],
    ['sine', 3600, 3600, 0.12, 0.05, 0.1],
  ],
  bonk: [
    ['triangle', 420, 260, 0.1, 0.11],
    ['triangle', 300, 200, 0.1, 0.06, 0.07],
  ],
  paper: [
    ['noise', 'highpass', 3000, 6000, 0.12, 0.08],
    ['noise', 'highpass', 3000, 6000, 0.1, 0.06, 0.1],
  ],
};

/** The low rumble as a boss heats up, the rising "hup" of a wind-up and the thump of a body landing. */
export const HEAT_SOUND = {
  rumble: [
    ['sine', 55, 42, 0.9, 0.12],
    ['noise', 'lowpass', 160, 90, 0.9, 0.1],
  ],
  windup: [
    ['sine', 170, 340, 0.3, 0.05],
    ['noise', 'lowpass', 220, 120, 0.3, 0.05],
  ],
  thump: [
    ['sine', 120, 45, 0.22, 0.14],
    ['noise', 'lowpass', 400, 120, 0.16, 0.08],
  ],
} as const satisfies Record<string, Recipe>;

/** The landing warning: a short bright tick as it starts and a deep thud as its ring closes on the impact. */
export const WARN_SOUND = {
  tick: [
    ['square', 1560, 1560, 0.045, 0.05],
    ['sine', 2340, 2340, 0.06, 0.04, 0.07],
  ],
  impact: [
    ['sine', 95, 38, 0.26, 0.16],
    ['noise', 'lowpass', 700, 160, 0.14, 0.1],
  ],
} as const satisfies Record<string, Recipe>;

/** When a recipe's last voice ends, s. */
export const recipeSeconds = (r: Recipe): number =>
  Math.max(...r.map((v) => (v[0] === 'noise' ? v[4] + (v[6] ?? 0) : v[3] + (v[5] ?? 0))));

/** The most a recipe could sum to if every voice peaked at once. */
export const recipePeak = (r: Recipe): number =>
  r.reduce((a, v) => a + (v[0] === 'noise' ? v[5] : v[4]), 0);
