/** Every number of the diorama's cover: the bush and the tree creatures come out from behind, duck behind and vanish behind. Lengths are logical px unless said. */

import type { BehaviourId } from '../../scenes/carnival/targets.data';
import { HEDGE } from '../../scenes/carnival/peek/peek.data';
import { peekOn } from '../../scenes/carnival/peek/peekRules';
import { COVER_BOXES } from './propsAtlas.data';
import { clearLane } from '../../scenes/carnival/readable/treeRules';

/** The kill switch: false and the stage has no cover (it never has any with the diorama off). */
export const OCCLUDERS_ON = true;

export type CoverId = 'bush' | 'tree' | 'hedge';

/** Where each lies in the picture, and the round of leaves that hides things (shares of the box, from its top left). */
export interface CoverPic {
  readonly box: readonly number[];
  readonly leaves: {
    readonly x: number;
    readonly y: number;
    readonly rx: number;
    readonly ry: number;
  };
}
export const COVER_PICS: Readonly<Record<CoverId, CoverPic>> = {
  bush: { box: COVER_BOXES.bush, leaves: { x: 0.5, y: 0.5, rx: 0.46, ry: 0.44 } },
  /** Hide and splash's third (`peek/`): the bush's picture again. */
  hedge: { box: COVER_BOXES.bush, leaves: { x: 0.5, y: 0.5, rx: 0.46, ry: 0.44 } },
  tree: { box: COVER_BOXES.tree, leaves: { x: 0.5, y: 0.3, rx: 0.45, ry: 0.26 } },
};

/** Where they stand: `x` in half-widths as seen at rest, `z` a share of the eye's distance, `h` a share of the view's height as seen. */
export const COVER_PLACES = {
  tall: [
    { id: 'bush', x: -0.72, z: 0.05, h: 0.115 },
    { id: 'tree', x: 0.5, z: 0.02, h: 0.25 },
  ],
  wide: [
    { id: 'bush', x: -0.72, z: 0.05, h: 0.26 },
    { id: 'tree', x: 0.66, z: 0.02, h: 0.36 },
  ],
} as const;

/** Every cover that stands on the lawn now. */
export function coverPlaces(
  tall: boolean,
  peek = peekOn(),
): readonly { id: CoverId; x: number; z: number; h: number }[] {
  const own = clearLane(tall ? COVER_PLACES.tall : COVER_PLACES.wide, tall);
  return peek ? [...own, tall ? HEDGE.tall : HEDGE.wide] : own;
}

/** Drawn over the painted world and under the creatures; one that is behind is drawn just under the leaves. */
export const COVER_DEPTH = 8.9;
export const BEHIND_DEPTH = 8.8;

/** A creature this much covered, its middle too, is out of water's reach. */
export const HIDDEN_SHARE = 0.6;
/** Nothing stays out of reach longer than this in one go. */
export const MAX_HIDDEN_MS = 1200;

/** The beats of an act, ms. */
export const BEATS = {
  /** Waiting unseen before it comes out, and how much later each next one of a group does. */
  wait: 300,
  after: 110,
  groupMax: 6,
  /** Gliding in behind, staying there, popping up over the leaves, and going back to its own path. */
  duck: 380,
  stay: 480,
  pop: 230,
  leave: 520,
  /** One that vanishes is let go off the wall after this long behind. */
  gone: 500,
} as const;

/** How far from the leaves' middle a creature may be to duck or vanish (shares of the view's width), and how often an act starts. */
export const REACH = {
  duck: 0.34,
  vanish: 0.36,
  /** Vanishes only if its own path would have it off the wall within this, s. */
  lastS: 2.2,
  /** Comes out only if its own path begins within this of the leaves. */
  enter: 0.8,
  coolMs: 1800,
  /** One creature ducks again only after this. */
  againMs: 7000,
  /** A group's members follow its first within this. */
  groupMs: 700,
} as const;

/** The wave from which creatures use the cover: the first teaches, everything in the open. */
export const FROM_WAVE = 2;

/** Which ways of moving can join each act. */
export const CAN: Readonly<Record<'emerge' | 'duck' | 'vanish', readonly BehaviourId[]>> = {
  emerge: ['straight', 'zigzag', 'dash', 'drift', 'bounce', 'sway', 'rise', 'orbit'],
  duck: ['straight', 'zigzag', 'drift', 'orbit', 'sway', 'bounce'],
  vanish: ['straight', 'zigzag', 'dash', 'bounce'],
};

/** Leaves shaken off, and how the cover rocks. */
export const RUSTLE = {
  /** The bits shaken off (leaves in the Garden, confetti at the fair). */
  leafColour: 0x72b486,
  ms: 620,
  tilt: 0.055,
  leaves: 7,
  max: 21,
  gravity: 520,
  lifeMs: 900,
} as const;
