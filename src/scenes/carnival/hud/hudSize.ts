/**
 * The HUD's sizes in force: `HUD` as it is, or the slim set of the lean arm, where everything persistent
 * stands in the top 18% of an upright phone (the owner, 2026-12-28: "by slimming down and moving the HUD
 * elements up, we'll be able to have more of a canvas for movement"). The caged friend moves up beside
 * the pause button, the hearts and the next launcher shrink and rise, and the boss bar is one slim line
 * under them. Pure.
 */

import { HUD } from './hud.data';
import { hudLean } from './hudLeanState';

interface Sides {
  readonly landscape: number;
  readonly portrait: number;
}

export interface HudSizes {
  /** The hearts' (and the lean cage's) distance under the view's top. */
  readonly topPx: Sides;
  readonly sidePx: number;
  readonly hearts: { readonly sizePx: Sides; readonly gapPx: number; readonly shown: number };
  /** `leftPx`: where the cage's column starts, from the view's left edge. */
  readonly cage: {
    readonly h: Sides;
    readonly columnPx: number;
    readonly dropPx: Sides;
    readonly leftPx: Sides;
  };
  readonly launcher: {
    readonly ringR: Sides;
    readonly barW: Sides;
    readonly barH: number;
    readonly gapPx: number;
    readonly belowHeartsPx: number;
  };
}

const FULL: HudSizes = {
  ...HUD,
  cage: { ...HUD.cage, leftPx: { landscape: HUD.sidePx, portrait: HUD.sidePx } },
};

export const SLIM: HudSizes = {
  topPx: { landscape: 12, portrait: 26 },
  sidePx: 24,
  hearts: { sizePx: { landscape: 50, portrait: 66 }, gapPx: 10, shown: 3 },
  cage: {
    h: { landscape: 104, portrait: 130 },
    columnPx: 130,
    dropPx: { landscape: 0, portrait: 0 },
    leftPx: { landscape: 66, portrait: 118 },
  },
  launcher: {
    ringR: { landscape: 36, portrait: 42 },
    barW: { landscape: 176, portrait: 176 },
    barH: 30,
    gapPx: 12,
    belowHeartsPx: 8,
  },
};

/** The slim boss bar: its centre and its name's centre under the view's top, the name's height and room, px. */
export const SLIM_BOSS = {
  barTop: { landscape: 34, portrait: 208 },
  nameTop: { landscape: 72, portrait: 172 },
  nameH: 28,
  nameMaxW: { landscape: 360, portrait: 300 },
  /** Upright, the name's middle from the view's left: the gap between the cage and the launcher's ring. */
  nameX: 424,
  /** Room left of the bar for the villain's chest, which stands over its end. */
  chestPx: 44,
} as const;

/** The sizes this session's HUD is drawn with. */
export function hudSize(): HudSizes {
  return hudLean() ? SLIM : FULL;
}
