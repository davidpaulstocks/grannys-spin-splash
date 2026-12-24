/**
 * The phase-2 payloads' own sounds, as recipes for the ammo's small synth (`ammo/ammoSound.ts`, the
 * format of `ammo/ammoSounds.data.ts`: oscillators and filtered noise, nothing to download), played
 * through the same bus so mute and the ads' fade cover them. Each is kept at or under the quietest of
 * the boss's pops (a peak of 0.12 for any one voice, 0.3 summed): they sit under the band. Nobody has
 * heard these; they are measured, not judged (`tests/unit/paySeekerGeyser.test.ts` holds each one
 * short, quiet and different from every other).
 */

import type { Recipe } from '../../ammo/ammoSounds.data';

export type PaySoundId =
  | 'dartZip'
  | 'geyserRumble'
  | 'geyserGush'
  | 'stickySplat'
  | 'stickyPop'
  | 'boomerangWhirr'
  | 'boomerangCatch'
  | 'rainStart'
  | 'pinballDing'
  | 'waveSurf'
  | 'bolaWrap'
  | 'freezeCrackle'
  | 'iceShatter'
  | 'vortexWhirl'
  | 'vortexBurst';

export const PAY_SOUND: Readonly<Record<PaySoundId, Recipe>> = {
  // A seeker's darts after the first: a thin rising zip each.
  dartZip: [
    ['sine', 1700, 2600, 0.07, 0.035],
    ['noise', 'highpass', 3200, 5200, 0.05, 0.02],
  ],
  // A geyser's shot going in: a low thud and a muffled rumble underfoot.
  geyserRumble: [
    ['sine', 80, 46, 0.26, 0.09],
    ['noise', 'lowpass', 340, 140, 0.24, 0.06],
  ],
  // Its eruption: a gush of water rising, with a lift in pitch.
  geyserGush: [
    ['noise', 'bandpass', 500, 2400, 0.45, 0.1],
    ['sine', 110, 230, 0.3, 0.06],
    ['triangle', 330, 700, 0.24, 0.03, 0.06],
  ],
  // A sticky blob landing: a wet slap.
  stickySplat: [
    ['sine', 230, 85, 0.16, 0.08],
    ['noise', 'lowpass', 1000, 280, 0.12, 0.05],
  ],
  // Its pop on everything it caught: a juicy plop that rises.
  stickyPop: [
    ['sine', 300, 900, 0.1, 0.09],
    ['noise', 'bandpass', 1200, 2600, 0.14, 0.06, 0.02],
    ['triangle', 650, 1300, 0.1, 0.03, 0.04],
  ],
  // A boomerang leaving: three swishes, quicker than they sound apart.
  boomerangWhirr: [
    ['noise', 'bandpass', 1200, 2000, 0.12, 0.05],
    ['noise', 'bandpass', 1400, 2200, 0.12, 0.045, 0.14],
    ['noise', 'bandpass', 1300, 2100, 0.12, 0.04, 0.28],
  ],
  // Caught in Granny's hands: a bright clack and a small ding.
  boomerangCatch: [
    ['triangle', 880, 880, 0.09, 0.06],
    ['square', 1320, 1320, 0.06, 0.025, 0.02],
    ['noise', 'highpass', 4000, 6200, 0.04, 0.04],
  ],
  // Phase 3. A cloud opening: a soft rising patter of drops.
  rainStart: [
    ['noise', 'highpass', 2500, 4200, 0.5, 0.05],
    ['noise', 'bandpass', 1800, 2600, 0.3, 0.04, 0.1],
    ['sine', 1400, 1100, 0.05, 0.03, 0.2],
  ],
  // A pinball's bounce: a bright bell's ding.
  pinballDing: [
    ['triangle', 1568, 1568, 0.22, 0.06],
    ['sine', 3136, 3136, 0.15, 0.025],
  ],
  // A wave rising and running out: a surf's rush.
  waveSurf: [
    ['noise', 'lowpass', 600, 2600, 0.5, 0.1],
    ['noise', 'bandpass', 900, 1500, 0.35, 0.05, 0.1],
  ],
  // A bola wrapping: two quick rope whips.
  bolaWrap: [
    ['noise', 'bandpass', 1600, 2600, 0.08, 0.06],
    ['noise', 'bandpass', 1500, 2500, 0.08, 0.05, 0.12],
    ['sine', 520, 400, 0.12, 0.04, 0.05],
  ],
  // Ice forming: a crisp crackle and a cold shimmer.
  freezeCrackle: [
    ['noise', 'highpass', 4000, 6500, 0.2, 0.05],
    ['sine', 2100, 2400, 0.3, 0.03, 0.05],
    ['triangle', 3150, 3400, 0.25, 0.02, 0.1],
  ],
  // A frozen one shattering: a bright tinkle and a crack.
  iceShatter: [
    ['noise', 'highpass', 3500, 7000, 0.12, 0.08],
    ['triangle', 2600, 1900, 0.18, 0.05, 0.02],
    ['sine', 3900, 3500, 0.16, 0.03, 0.05],
  ],
  // A whirl turning: a rising swirl.
  vortexWhirl: [
    ['noise', 'bandpass', 400, 1400, 0.55, 0.07],
    ['sine', 180, 360, 0.5, 0.04],
  ],
  // The whirl bursting on its clump: a pop and a splash.
  vortexBurst: [
    ['sine', 160, 70, 0.22, 0.1],
    ['noise', 'bandpass', 700, 2200, 0.3, 0.08, 0.02],
  ],
};
