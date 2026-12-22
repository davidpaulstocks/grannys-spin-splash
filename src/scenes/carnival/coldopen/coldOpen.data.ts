/** Every number of the cold open (`?verb=carnival&arm=open:on`): the shot list of strategy F1 and the first prize of F4. */

import type { VisitorId } from '../../../entities/visitor/visitor.types';
import type { DramaRow } from '../rig/drama.data';

/** The `open` factor: `off` is today's caging opening, `on` is the match-cut cold open. */

/** Timings, ms of real time unless the name says story time (story time runs slowed after the miss). */
export const COLD_OPEN = {
  /** Granny's first arc reaches where it was aimed (and misses behind him) at this story time. */
  missAtMs: 600,
  /** Story-time speed from the miss until the player's shot lands. */
  slowScale: 0.2,
  /** The pointer must rest on him this long to count as a press. */
  hoverFireMs: 350,
  hoverRadiusShare: 0.55,
  /** A second arc that also stops short and waits (real time). */
  autoArcAtMs: 3000,
  /** The last resort: the game fires for a player who never does (real time). */
  forcedHitAtMs: 6000,
  /** A later world's short open: the game hits him this soon (real time) if the player has not. */
  shortHitAtMs: 900,
  /** The guaranteed shot's flight, and the hit-stop on impact. */
  hitFlightMs: 170,
  hitstopMs: 80,
  /** He leaves; the cage he carried is flung down this long after impact. */
  fleeMs: 1400,
  cageDropAfterImpactMs: 700,
  spinTurns: 1.5,
  fistShakeMs: 420,
} as const;

/** Where he is, as shares of the view: frame zero, the hang, and off the top right. */
export const POSE = {
  start: { x: 0.5, y: 0.36 },
  hold: { x: 0.62, y: 0.32 },
  exit: { x: 1.35, y: -0.32 },
  /** Height as a share of the playing field, and the largest height in px. */
  heightShare: 0.8,
  maxHeightPx: 560,
  bobPx: 10,
  bobPerS: 2.2,
} as const;

/** The crown (his trophy) on the picture, as shares of its size from the centre; the cage under his arm (corner-cage sized, and it travels to the corner when he is hit). */
export const CROWN_AT = { x: 0.31, y: -0.38 } as const;
export const CARRIED = { x: -0.3, y: 0.3, lift: 70 } as const;

/** The dust bunnies tumbling from his coat: pictures (real targets after the hit), offsets in his heights. */
export const BUNNIES: readonly {
  id: VisitorId;
  dx: number;
  dy: number;
  fall: number;
  spin: number;
}[] = [
  { id: 'bananas', dx: 0.14, dy: 0.46, fall: 0.5, spin: 2.2 },
  { id: 'rubber_duck', dx: 0.34, dy: 0.34, fall: 0.38, spin: -1.7 },
  { id: 'bananas', dx: 0.24, dy: 0.66, fall: 0.62, spin: 1.3 },
];
export const BUNNY_HEIGHT_SHARE = 0.2;
export const BUNNY_FALL_CAP = 0.55;

/** The sunset behind frame zero, and how long it takes to clear after he is hit. */
export const SUNSET = { tint: 0xff8a3d, alpha: 0.24, clearMs: 1800 } as const;

/** Granny's arc in the air: its curve's lift (share of the span), droplets and spacing, and speeds. */
export const ARC_SHOT = {
  droplets: 16,
  spacing: 0.032,
  /** Where along the curve the head is at frame zero, and the curve's reach past the aim point. */
  headStart: 0.62,
  lift: 0.34,
  /** How far the curve bows to the right of its chord, as a share of the span. */
  bowX: 0.3,
  /** Share of the crown-to-muzzle span the first arc misses behind him by. */
  missBehind: 0.16,
  dropletScale: 1.1,
  /** The second arc stops this far along the curve and waits there. */
  stallAt: 0.62,
} as const;

/** The ring that says where to shoot. */
export const RING = { alpha: 0.85, pulsePerS: 3, scale: 2.4, tint: 0xffc93c } as const;

/** The crown trophy on the blaster: height px and where it sits against the rig's pivot. */
export const TROPHY = { heightPx: 76, dx: 64, fromBottomPx: 190, hopPx: 16, hopMs: 110 } as const;

/** The first prize (strategy F4): a treat popped, or one given this long after the hit, lends this blaster. */
export const PRIZE = {
  giftAfterImpactMs: 6500,
  giftId: 'trophy',
  lendGunId: 'omega_soaker',
  lendTier: 3,
  lendMs: 8000,
  barHeightPx: 8,
  barColour: 0xffc93c,
} as const;

/** What the rig plays on the hit and as he leaves (times from impact), on the existing shot-list actions. */
export const AFTER_HIT: readonly DramaRow[] = [
  { t: 700, action: 'slam' },
  { t: 700, action: 'hitstop', p: { ms: 110 } },
  { t: 700, action: 'shake', p: { big: 1 } },
  { t: 1050, action: 'glint' },
  { t: 1200, action: 'suck' },
  { t: 1300, action: 'drain' },
];
