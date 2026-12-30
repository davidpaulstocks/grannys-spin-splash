/** Impact first, reward second: the numbers of a hit's first tenth of a second (docs/COMBAT_FEEL_2026-12-30.md, U1 and U2). Times are real ms. */

import type { PunchKind } from '../../../systems/screenPunch.data';
import type { FeelTier } from '../../../systems/feelTier';

/** The kill switch; `?hitfeel=0` in a test link does the same for one page load. */
export const HITFEEL_ON = true;

/** What a bomb did to the body it struck. */
export type StrikeKind = 'hit' | 'kill' | 'bullseye' | 'bossBody' | 'bossWeak';

export interface StrikeSpec {
  /** The struck body stands still and squashed this long; the world and other bombs run on. */
  readonly holdMs: number;
  /** It is white this long, from the frame of contact. */
  readonly flashMs: number;
  /** Its length along the bomb's way while it is held. */
  readonly squash: number;
  /** The page's own kick and flash (`systems/screenPunch.ts`). */
  readonly punch: PunchKind;
}

export const HITFEEL = {
  /** Each part can be stood down by itself. */
  parts: { order: true, flash: true, hold: true },
  kinds: {
    hit: { holdMs: 70, flashMs: 50, squash: 0.72, punch: 'hit' },
    kill: { holdMs: 70, flashMs: 50, squash: 0.6, punch: 'kill' },
    bullseye: { holdMs: 90, flashMs: 66, squash: 0.6, punch: 'bullseye' },
    bossBody: { holdMs: 50, flashMs: 50, squash: 0.88, punch: 'bossBody' },
    bossWeak: { holdMs: 90, flashMs: 66, squash: 0.84, punch: 'bossWeak' },
  } satisfies Record<StrikeKind, StrikeSpec>,
  /** Coins, "+N" and praise come this long after the bomb lands. */
  rewardMs: 100,
  /** The same body is never held again within this long of its last hold. */
  gapMs: 120,
  /** A frame this long or longer: nobody is held, and the squash and the white last the one frame. */
  slowFrameMs: 60,
  /** Let go, it springs to `spring` along the bomb's way and is itself again after `springMs`. */
  spring: 1.25,
  springMs: 160,
  /** Let go, it is knocked back over this long: it goes there, it does not appear there. */
  knockMs: 70,
  /** The soft light behind a finished body goes out over this long once it is let go. */
  lightMs: 320,
  /** The squash the rest of the game reads off a held body (its wobble, its shadow). */
  held: 0.5,
} as const;

/** The one splat of a hit: a burst of the launcher's water behind the creature. */
export const HIT_SPLAT = {
  pool: 5,
  /** Its width against the creature's drawn size, for a hit that does not finish it and one that does. */
  hit: 1.15,
  kill: 1.5,
  /** It lands between the creature's middle (0) and the point the bomb touched (1). */
  toward: 0.35,
  /** Over everything that lies on the lawn and under everyone who stands (the 2D picture; the 3D stage lays it there itself). */
  depth: 9,
  /** After the hold it swells to `swell` and fades over `fadeMs`. */
  swell: 1.12,
  fadeMs: 110,
  alpha: 0.95,
  /** The painted one: a frame of its hold lasts this long, its burst's first frame is drawn this much bigger, and the paint fills this share of its cell. */
  frameMs: 17,
  first: 1.6,
  fills: 0.88,
} as const;

/** Droplets the splat breaks into, by feel tier. */
export const SPLAT_DROPS: Readonly<Record<FeelTier, number>> = { full: 6, lite: 3, min: 0 };
/** The coins a payment throws where the feel is the least. */
export const MIN_COINS = 2;
/** A bullseye's kill slows the world for a moment, on the full feel only. */
export const BULLSEYE_SLOW = { ms: 120, scale: 0.5 } as const;
/** A miss's crown against today's: a hit is the bigger splash. */
export const MISS_CROWN = 0.6;
/** A "+N" stands this far over the creature's middle (shares of its size), clear of the splat. */
export const PAID_LIFT = 0.95;
/** The wet mark a hit leaves on the lawn: how wide for a bomb of size 1 (px), from what share of it it spreads, how long it lies, how strong. */
export const MARK = { wide: 120, from: 0.7, lifeS: 1.1, alpha: 0.8 } as const;
