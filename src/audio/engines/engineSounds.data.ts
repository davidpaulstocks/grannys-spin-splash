/**
 * The engines' sounds under the `eng` arm (docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md section 3.3,
 * E3), as recipes for the ammo's small synth (`scenes/carnival/ammo/ammoSounds.data.ts` explains the
 * format: [wave, from Hz, to Hz, s, level, start s] or ['noise', filter, from Hz, to Hz, s, level,
 * start s]; no files, no download). A charge plays at each step of the pull, higher at each; `full`
 * adds what a full pull makes (a latch, a brace, a fuse's tinks, a held note). A release plays as the
 * shot leaves. Nobody has heard these: their levels are rendered offline (`window.__renderEngineSounds()`)
 * and kept near the sling's twang. The sling's charge is silent and its release is the twang itself.
 */

import type { Recipe } from '../../scenes/carnival/ammo/ammoSounds.data';
import type { EngineId, ScaleClass } from '../../scenes/carnival/launchers/catalog.types';

/** The pull's steps at which a charge sound plays (a full pull also plays `full`). */
export const CHARGE_STEPS = [0.25, 0.5, 0.75, 1] as const;
/** Each step is this much higher than the one before. */
export const STEP_RISE = 0.16;

export interface EngineSound {
  /** At each step of the pull (empty: silent). */
  readonly charge: Recipe;
  /** Once, when the pull is full. */
  readonly full: Recipe;
  /** As the shot leaves (empty: today's twang). */
  readonly release: Recipe;
}

export const ENGINE_SOUND: Readonly<Record<EngineId, EngineSound>> = {
  // Rubber creak and twang, as now: the twang is SFX's.
  sling: { charge: [], full: [], release: [] },
  // A lower creak, a brace click at full, a double twang.
  wrist: {
    charge: [['sawtooth', 150, 128, 0.07, 0.028]],
    full: [['square', 2300, 2300, 0.02, 0.05]],
    release: [
      ['triangle', 400, 85, 0.2, 0.13],
      ['triangle', 360, 80, 0.18, 0.11, 0.03],
      ['sine', 700, 260, 0.08, 0.035],
    ],
  },
  // A rising cord hum, a latch click at full, a flat thwack.
  crossbow: {
    charge: [['triangle', 210, 230, 0.1, 0.03]],
    full: [
      ['square', 1800, 1800, 0.02, 0.06],
      ['square', 1150, 1150, 0.02, 0.05, 0.03],
    ],
    release: [
      ['noise', 'bandpass', 1300, 480, 0.07, 0.24],
      ['triangle', 190, 90, 0.09, 0.16],
      ['square', 900, 700, 0.02, 0.05],
    ],
  },
  // A rising boi-oi-oing and a BOING.
  spring: {
    charge: [
      ['sine', 290, 380, 0.09, 0.034],
      ['sine', 300, 390, 0.09, 0.018, 0.02],
    ],
    full: [],
    release: [
      ['sine', 230, 560, 0.26, 0.14],
      ['sine', 245, 590, 0.24, 0.07, 0.015],
      ['triangle', 340, 160, 0.18, 0.06],
    ],
  },
  // A hiss rising in pitch and a psht-pop.
  pump: {
    charge: [['noise', 'bandpass', 1100, 1900, 0.08, 0.05]],
    full: [],
    release: [
      ['noise', 'highpass', 3200, 1400, 0.14, 0.19],
      ['sine', 640, 150, 0.09, 0.14, 0.1],
    ],
  },
  // Ratchet clicks and a THUNK.
  ballista: {
    charge: [
      ['square', 880, 880, 0.015, 0.045],
      ['square', 940, 940, 0.015, 0.04, 0.04],
    ],
    full: [],
    release: [
      ['triangle', 150, 58, 0.17, 0.18],
      ['noise', 'lowpass', 900, 220, 0.11, 0.19],
      ['square', 320, 280, 0.025, 0.05],
    ],
  },
  // A rope groan and a WHUMP.
  catapult: {
    charge: [
      ['triangle', 95, 82, 0.14, 0.05],
      ['noise', 'lowpass', 420, 300, 0.12, 0.05],
    ],
    full: [],
    release: [
      ['sine', 115, 44, 0.3, 0.138],
      ['noise', 'lowpass', 520, 120, 0.24, 0.114],
    ],
  },
  // A fizzing fuse, two tinks at full, a BOOM.
  cannon: {
    charge: [['noise', 'highpass', 4200, 5200, 0.09, 0.035]],
    full: [
      ['sine', 2600, 2600, 0.05, 0.05],
      ['sine', 2600, 2600, 0.05, 0.05, 0.09],
    ],
    release: [
      ['sine', 95, 34, 0.46, 0.136],
      ['noise', 'lowpass', 1300, 140, 0.42, 0.115],
      ['triangle', 62, 30, 0.5, 0.063],
    ],
  },
  // A deep timber creak, a held low note at full, a long whoosh with a crack.
  trebuchet: {
    charge: [
      ['sawtooth', 72, 62, 0.16, 0.034],
      ['noise', 'lowpass', 320, 240, 0.14, 0.05],
    ],
    full: [['triangle', 55, 55, 0.6, 0.06]],
    release: [
      ['noise', 'bandpass', 380, 1800, 0.46, 0.17],
      ['noise', 'highpass', 2600, 2200, 0.05, 0.2, 0.34],
      ['sine', 82, 40, 0.22, 0.16, 0.38],
    ],
  },
  // Gears, three rising tones (the steps), the deepest boom.
  colossus: {
    charge: [
      ['square', 120, 120, 0.03, 0.03],
      ['square', 135, 135, 0.03, 0.03, 0.05],
      ['sine', 110, 110, 0.18, 0.05],
    ],
    full: [['sine', 196, 196, 0.4, 0.05]],
    release: [
      ['sine', 62, 24, 0.72, 0.131],
      ['noise', 'lowpass', 650, 80, 0.62, 0.104],
      ['triangle', 46, 22, 0.8, 0.057],
    ],
  },
};

/** A bigger machine sounds lower and a little louder: pitch and level by scale class. */
export const CLASS_SOUND: Readonly<Record<ScaleClass, { pitch: number; level: number }>> = {
  1: { pitch: 1, level: 1 },
  2: { pitch: 0.96, level: 1.04 },
  3: { pitch: 0.92, level: 1.08 },
  4: { pitch: 0.88, level: 1.12 },
  5: { pitch: 0.82, level: 1.18 },
  6: { pitch: 0.76, level: 1.25 },
};
