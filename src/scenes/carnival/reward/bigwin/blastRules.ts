/**
 * The cage's explosion as pure rules (no Phaser, unit-tested in `tests/unit/cageBlast.test.ts`): the cage
 * is snatched out of its corner to the middle of the stage, shakes and glows, blows up, and the friend leaps
 * out, turns over, lands and stands there. Everything is a matter of the win's time (`bigwinRules.ts`).
 */

import {
  BIG_WIN,
  clamp01,
  easeOut,
  mix,
  popAt,
  smooth,
  through,
  type Pose,
  type WinMarks,
} from './bigwinRules';

/** The beats, ms from the killing blow. */
export const BLAST = {
  /** The cage leaves its corner as he bursts, and is big in the middle of the stage. */
  fromMs: BIG_WIN.burstMs,
  bigMs: BIG_WIN.burstMs + 190,
  /** It has shaken and glowed, and explodes; the picture holds still for `stopMs`. */
  atMs: BIG_WIN.blastMs,
  stopMs: 80,
  /** The last of the telegraph: the cage goes white. */
  whiteMs: 70,
  /** The friend has landed, front and centre, and has the stage until the blaster rises. */
  landMs: BIG_WIN.friendOutMs,
  tadaEndMs: BIG_WIN.blasterFromMs,
  /** The first win: the friend steps aside for the blaster in this long. */
  asideMs: 220,
  /** The pieces are gone this long after the explosion. */
  piecesMs: 640,
} as const;

/** The friend's height in the cage, and how far under the cage's middle its own is, as shares of the cage's. */
export const IN_CAGE = { h: 0.66, dy: 0.07 } as const;

export interface CageSpot {
  readonly x: number;
  readonly y: number;
  readonly h: number;
}

export interface CagePose extends CageSpot {
  readonly rot: number;
  /** How gold the bars are (0 to 1), and how white. */
  readonly gold: number;
  readonly white: number;
}

/** The cage at `t`, until it explodes. `reduced`: it does not shake. */
export function cagePose(t: number, corner: CageSpot, stage: CageSpot, reduced = false): CagePose {
  const k = through(t, BLAST.fromMs, BLAST.bigMs - BLAST.fromMs);
  const go = smooth(k);
  const tell = through(t, BLAST.bigMs, BLAST.atMs - BLAST.bigMs);
  // In its corner it rattles from the blow on; on the stage harder and harder.
  const shake = reduced ? 0 : k <= 0 ? 0.05 : k < 1 ? 0 : 0.02 + 0.05 * tell;
  const h = mix(corner.h, stage.h, go) * (1 + 0.08 * Math.sin(clamp01(k) * Math.PI) + 0.1 * tell);
  return {
    x: mix(corner.x, stage.x, go) + Math.sin(t * 0.13) * shake * h,
    y: mix(corner.y, stage.y, go) + Math.cos(t * 0.17) * shake * 0.5 * h,
    h,
    rot: Math.sin(t * 0.11) * shake * 1.4 + Math.sin(k * Math.PI) * 0.25,
    gold: tell,
    white: through(t, BLAST.atMs - BLAST.whiteMs, BLAST.whiteMs),
  };
}

/** Time since the explosion with the hit-stop taken out: it opens a crack at once, holds, then flies. */
export function sinceBlast(t: number): number {
  const ms = t - BLAST.atMs;
  if (ms < 0) return -1;
  return ms < BLAST.stopMs ? 0 : ms - BLAST.stopMs;
}

export interface PiecePose {
  readonly dx: number;
  readonly dy: number;
  readonly rot: number;
  readonly alpha: number;
  readonly scale: number;
}

/**
 * A piece of the cage whose middle is at (`gx`, `gy`) of it (-1 to 1 from its centre), `ms` since the
 * explosion (`sinceBlast`): thrown outward and toward the player, turning, then falling. `h` is the cage's height.
 */
export function piecePose(gx: number, gy: number, ms: number, h: number): PiecePose {
  const k = clamp01(ms / BLAST.piecesMs);
  const out = 0.12 + easeOut(k);
  const s = ms / 1000;
  const side = gx === 0 ? 0.15 : gx;
  return {
    dx: side * h * 1.35 * out,
    dy: gy * h * 0.75 * out - h * 0.15 * out + h * 1.7 * s * s,
    rot: (side - gy * 0.4) * 7 * s,
    scale: 1 + 0.7 * easeOut(k),
    alpha: 1 - clamp01((ms - BLAST.piecesMs * 0.62) / (BLAST.piecesMs * 0.38)),
  };
}

/** Shard `i` of `n`: baked splinters of gold thrown all round, further than the pieces. */
export function shardPose(i: number, n: number, ms: number, h: number): PiecePose {
  const a = (i / n) * Math.PI * 2 + (i % 3) * 0.21;
  const far = h * (0.9 + ((i * 7) % 5) * 0.22);
  const k = clamp01(ms / BLAST.piecesMs);
  const s = ms / 1000;
  return {
    dx: Math.cos(a) * far * (0.15 + easeOut(k)),
    dy: Math.sin(a) * far * (0.15 + easeOut(k)) + h * s * s,
    rot: a + s * 9 * (i % 2 ? 1 : -1),
    scale: (1 + ((i * 3) % 4) * 0.25) * (1 - 0.5 * k),
    alpha: 1 - k * k * k,
  };
}

export interface FriendPose extends Pose {
  /** Its squash and stretch about its own middle (`y` already keeps its feet down). */
  readonly sx: number;
  readonly sy: number;
}

const LEAP_ARC_SHARE = 0.32;
const HOP = { fromMs: 260, ms: 320, share: 0.09 } as const;

const flat = (p: Pose): FriendPose => ({ ...p, sx: 1, sy: 1 });

/** The friend standing at `s` `ms` after landing: a deep squash that springs back, one hop, a sway. */
function standing(s: CageSpot, ms: number): FriendPose {
  const spring = 0.3 * Math.exp(-ms / 90) * Math.cos(ms / 48);
  const sy = 1 - spring;
  const hop = Math.sin(through(ms, HOP.fromMs, HOP.ms) * Math.PI) * HOP.share * s.h;
  return {
    x: s.x,
    y: s.y + (s.h * (1 - sy)) / 2 - hop,
    h: s.h,
    rot: Math.sin(ms / 95) * 0.06 * (1 - Math.exp(-ms / 160)),
    on: true,
    sx: 1 + spring * 0.8,
    sy,
  };
}

/**
 * The friend at `t`: in the cage as it flies and shakes, out of the explosion in one turning leap, landed at
 * `tada` for the whole stage to see, then into the band's `pip`; at a first win by way of `aside`, beside the
 * blaster. Spots are its middle.
 */
export function friendPose(
  t: number,
  m: WinMarks,
  corner: CageSpot,
  stage: CageSpot,
  spots: { readonly tada: CageSpot; readonly aside: CageSpot; readonly pip: CageSpot },
): FriendPose {
  const { tada, aside, pip } = spots;
  const caged = cagePose(Math.min(t, BLAST.atMs), corner, stage);
  const from = {
    x: caged.x,
    y: caged.y + caged.h * IN_CAGE.dy,
    h: caged.h * IN_CAGE.h,
  };
  if (t < BLAST.atMs + BLAST.stopMs) {
    // The hit-stop: it stands in the light, already a little bigger.
    const grown = t >= BLAST.atMs ? 1.12 : 1;
    return flat({ ...from, h: from.h * grown, rot: caged.rot, on: t >= 0 });
  }
  if (t < BLAST.landMs) {
    const k = through(t, BLAST.atMs + BLAST.stopMs, BLAST.landMs - BLAST.atMs - BLAST.stopMs);
    const up = Math.sin(k * Math.PI);
    return {
      x: mix(from.x, tada.x, k),
      y: mix(from.y, tada.y, k) - up * tada.h * LEAP_ARC_SHARE,
      h: mix(from.h * 1.12, tada.h, popAt(k)),
      rot: smooth(k) * Math.PI * 2,
      on: true,
      sx: 1 - 0.14 * up,
      sy: 1 + 0.2 * up,
    };
  }
  const flyFrom = m.pipMs - BIG_WIN.friendFlyMs;
  const stays = flyFrom >= BLAST.tadaEndMs + BLAST.asideMs;
  if (t < flyFrom || t < BLAST.tadaEndMs) {
    const k = stays ? smooth(through(t, BLAST.tadaEndMs, BLAST.asideMs)) : 0;
    const at = {
      x: mix(tada.x, aside.x, k),
      y: mix(tada.y, aside.y, k),
      h: mix(tada.h, aside.h, k),
    };
    return standing(at, t - BLAST.landMs);
  }
  const start = stays ? aside : tada;
  const k = smooth(through(t, flyFrom, BIG_WIN.friendFlyMs));
  return flat({
    x: mix(start.x, pip.x, k),
    y: mix(start.y, pip.y, k) - Math.sin(k * Math.PI) * start.h * 0.3,
    h: mix(start.h, pip.h, k),
    rot: k * Math.PI * 2,
    on: t < m.pipMs,
  });
}
