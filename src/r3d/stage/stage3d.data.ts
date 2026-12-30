/** Every number of the Garden's staging in depth (docs/GARDEN_STAGE3D_2026-12-30.md). All of it is look: the stage is a canvas under the game's, its eye only ever moves with the play plane pinned, so nothing here can move a hit area. */

import { featureOn } from '../../systems/featureSwitch';

/** The kill switch: false and the stage is exactly as it was. `?stage3d=0` does the same in a test-link build. */
export const STAGE3D_ON = true;
export const STAGE3D_PARAM = 'stage3d';
export const stage3dOn = (): boolean => featureOn(STAGE3D_PARAM, STAGE3D_ON);

/** The eye's moves, as shares of its distance to the play plane (slide, dolly) and seconds. */
export const DRAMA = {
  /** The aim's slide is this many times what it was, and a held charge adds `chargeSway` more of it. */
  swayGain: 1.9,
  chargeSway: 0.5,
  /** The eye never stands further off its rest than this, whatever adds up. */
  maxSlideX: 0.22,
  maxSlideY: 0.12,
  maxDollyIn: -0.34,
  maxDollyOut: 0.22,
  /** A charge draws the eye in and down, so the lawn stretches and what is behind spreads apart. */
  chargeIn: 0.1,
  chargeDown: 0.03,
  chargeTauMs: 150,
  /** Springs that carry every kick: their pull and damping (a share of critical) and the shake's own, faster pair. */
  spring: { hz: 2.3, damp: 0.5 },
  shake: { hz: 7, damp: 0.22 },
  /** A release lunges the eye in after the bomb (peak share), a bomb landing and a creature popped punch it in, a hit on the boss rocks it. */
  kick: {
    release: 0.085,
    land: 0.07,
    pop: 0.045,
    bossHit: 0.05,
    bossArrive: 0.12,
    bossDefeat: -0.09,
    bigPop: 0.075,
    chain: 0.085,
  },
  /** The shake each of them adds (a share, sideways and up), fading by itself. */
  jolt: {
    release: 0.012,
    land: 0.02,
    pop: 0.008,
    bossHit: 0.014,
    bossArrive: 0.03,
    bigPop: 0.016,
    chain: 0.018,
  },
  /** The shortest wait between two kicks of one kind, ms. */
  gapMs: { pop: 140, land: 120, hit: 160 },
  /** The boss: while he makes his entrance the eye starts far back and low, then draws in toward him; during the fight it stays a little closer than at rest. */
  boss: {
    introFrom: { dolly: 0.16, y: -0.05 },
    introTo: { dolly: -0.11, y: -0.035 },
    fight: { dolly: -0.05, y: -0.02 },
    defeat: { dolly: 0.12, y: 0.02 },
    tauMs: 520,
  },
} as const;

/** A creature coming into the garden: it starts far (small, a little see-through, deep) and grows to its place; the boss takes longer and looms. */
export const ARRIVE = {
  small: { fromScale: 0.42, ms: 720, fromSolid: 0.3, back: 0.9 },
  boss: { fromScale: 0.3, ms: 1500, fromSolid: 0.55, back: 1.6 },
  /** The overshoot of the swell, so an arrival lands with a bounce. */
  overshoot: 1.5,
  /** How far back an arriving creature stands, as a share of its `back` times its own size. */
  depth: 0.8,
} as const;

/** A creature diving at Granny swells toward the eye: from this speed (px/s, downward) it grows, to this much more at the second speed. */
export const LOOM = { from: 320, to: 1000, more: 0.32 } as const;

/** Dark leaves and hedge in the foreground, near the eye at the screen's edges, which slide past as the eye moves: [prop, x (half-widths), z (share of the eye's distance), seen height (share of the view's), flip]. */
export const FOREGROUND = {
  lit: 0.3,
  tall: [
    ['bush_b', -1.2, 0.46, 0.12, false],
    ['bush_c', 1.22, 0.5, 0.13, true],
    ['hedge', -1.4, 0.3, 0.08, false],
    ['hedge', 1.42, 0.32, 0.08, true],
  ],
  wide: [
    ['bush_b', -1.15, 0.46, 0.22, false],
    ['bush_c', 1.17, 0.5, 0.24, true],
    ['hedge', -1.4, 0.3, 0.14, false],
    ['hedge', 1.4, 0.32, 0.14, true],
  ],
} as const;
