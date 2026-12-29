/** Marmalade the cat, asleep in the Garden (a friend: scenery behind the play plane, never a target, never in the aim). */

export const CAT = {
  /** Where she lies: across the lawn (a share of the half width), how far back (a share of the eye's distance) and her size, px. */
  nx: -0.8,
  z: -0.5,
  size: 54,
  /** Her breath: a rise and fall of her shape, a share of her height, and its period, s. */
  breath: 0.035,
  breathS: 3.6,
  /** A burst near her opens one eye: how near (px on the play plane) and for how long, s. */
  wakeNear: 260,
  eyeOpenS: 2.4,
  /** The marmalade colours. */
  fur: '#e8913a',
  stripe: '#c96f1f',
  belly: '#f6d9a8',
} as const;
