/** Every number of the crowd's moods and the species' idles (V3 life). Kill switch: `V3LIFE_ON`, or `?v3life=0` in a test-link build. */

export const V3LIFE_ON = true;
export const V3LIFE_PARAM = 'v3life';

/** The crowd. Distances px, times seconds, angles radians. */
export const MOOD = {
  /** A hit this fresh a rise of squash is a new hit; the neighbour feels it this far off and for this long. */
  hitRise: 0.3,
  flinchReach: 520,
  flinchS: 0.7,
  /** The ripple: a neighbour feels it this much later for each px away. */
  rippleSPerPx: 0.0006,
  flinchRoll: 0.4,
  flinchPitch: 0.26,
  flinchHop: 0.05,
  /** A chain: this many hits inside this window starts a cheer lasting this long (more for a longer chain, capped). */
  chainHits: 3,
  chainWindowS: 1.6,
  cheerS: 1.4,
  cheerMoreS: 0.25,
  cheerMaxS: 3,
  cheerHz: 2.4,
  cheerHop: 0.16,
  cheerRoll: 0.18,
  cheerSwing: 0.9,
  /** The villain winds up: everyone looks to him, then scatters when he lets go. */
  lookYaw: 0.55,
  lookAt: 520,
  lookS: 1.2,
  scareS: 0.9,
  scareRoll: 0.5,
  scarePitch: 0.38,
  scareShake: 0.22,
  scareShakeHz: 14,
  scareHop: 0.09,
  /** Only this many remembered events (a phone remembers fewer). */
  eventsMax: 6,
  eventsMaxLow: 3,
  /** After a hit it settles with a springy overshoot: seconds, hertz, radians. */
  recoverS: 0.9,
  recoverHz: 2.2,
  recoverPitch: 0.16,
  recoverRoll: 0.12,
} as const;

export type IdleStyle = 'scuttle' | 'bob' | 'peek' | 'sniff' | 'sway' | 'hover';

/**
 * How each species passes the time when it stands about. `every` seconds a short `burst` of it
 * (a share of the period), at this much (`yaw`, `pitch`, `roll`, `rise`) and hertz.
 */
export const IDLES: Readonly<
  Record<
    IdleStyle,
    { every: number; burst: number; hz: number; yaw: number; pitch: number; roll: number; rise: number }
  >
> = {
  scuttle: { every: 2.2, burst: 0.45, hz: 9, yaw: 0.34, pitch: 0.04, roll: 0.1, rise: 0.012 },
  bob: { every: 1.1, burst: 0.8, hz: 1.6, yaw: 0.05, pitch: 0.06, roll: 0.05, rise: 0.09 },
  peek: { every: 3.2, burst: 0.35, hz: 1, yaw: 0.7, pitch: 0.12, roll: 0.08, rise: 0.015 },
  sniff: { every: 2.6, burst: 0.4, hz: 5, yaw: 0.1, pitch: 0.32, roll: 0.04, rise: 0.01 },
  sway: { every: 4, burst: 0.9, hz: 0.45, yaw: 0.16, pitch: 0.03, roll: 0.16, rise: 0.01 },
  hover: { every: 1, burst: 1, hz: 3.2, yaw: 0.08, pitch: 0.07, roll: 0.14, rise: 0.05 },
};

/** Which idle each rig has. */
export const IDLE_OF_RIG: Readonly<Record<string, IdleStyle>> = {
  crowling: 'peek',
  magpie: 'peek',
  pip: 'bob',
  slug: 'sway',
  snail: 'sway',
  mole: 'sniff',
  rat: 'scuttle',
  wasp: 'hover',
  gnome_rig: 'sway',
  sergeant: 'peek',
};
