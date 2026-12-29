/**
 * The charge blast, back in the Garden (the owner: "where you drag it down and it kind of charges up and then you
 * get some kind of super powerful shot"). Holding a full pull for about a second charges ONE bigger, glowing bomb
 * that splashes the creatures round where it lands. Still one bomb a throw: no chaining, no second flight.
 */

/** The kill switch: false and a full pull throws the plain bomb as before. `?chargeblast=0` in a test-link build. */
export const CHARGEBLAST_GARDEN_ON = true;
export const CHARGEBLAST_PARAM = 'chargeblast';

export const SUPER = {
  /** A pull held at full this long charges the shot, ms (a flick or a part pull never does). */
  holdMs: 1700,
  /** Of that, the deliberate beat before the ring starts, ms: a flick or an aiming drag never reaches it. */
  delayMs: 500,
  /** A pull may dip under full this long without losing the charge, ms (a thumb's jitter). */
  graceMs: 160,
  /** After a super throw the next charge cannot start for this long, ms: the money stays bounded. */
  cooldownMs: 2500,
  /** The bomb is this much bigger than the plain one, and splashes this far (px, upright and sideways), a splash the plain bomb lacks. */
  sizeMul: 2.6,
  splashPx: { upright: 110, sideways: 95 },
  /** Every hit in flight and in the splash pays this much more than a plain bomb's (bounded: one bomb, one cooldown). */
  payMul: 1.5,
  /** The pay stays raised this long after the landing, ms (the splash's hits come a moment later). */
  payTailMs: 1400,
  /** How long a charged release may wait for its bomb to leave the muzzle, ms. */
  armMs: 900,
  /** Looks: the glow under the flying bomb (x its radius), the landing's rings and droplets, the camera kick. */
  glowRadii: 2.6,
  glowAlpha: 0.8,
  glowBakePx: 64,
  rings: 2,
  droplets: 26,
  shake: [160, 0.007],
  tint: 0xffc93c,
  /** The charge ring on the meter: its baked steps, its stroke (px) and its radius (px) around the knob. */
  ringSteps: 20,
  ringStrokePx: 6,
  ringRadiusPx: 34,
  ringKey: 'sb_ring',
  glowKey: 'sb_glow',
  depth: 9.2,
} as const;
