/**
 * Where the Concert's caged bandleader stands (pure, so it is unit-tested). The show keeps it on the
 * strip beside Granny; in the Concert it stands at the left edge just under the corner where Poki's
 * mobile page lays its white pill (it was hidden there, 2026-12-18), so the creature and its three
 * padlocks are always in sight.
 */

import { view } from '../../utils/view';
import { CAGE_ASPECT } from '../show/cageRules';
import { LEADER_HEIGHT, wallBottomFor, type LeaderSpot } from '../show/leaderRules';
import {
  LEADER_CAGE_EDGE,
  LEADER_CAGE_GAP,
  LEADER_CAGE_H,
  PILL_SIDEWAYS,
  PILL_UPRIGHT_HEIGHT_SHARE,
  PILL_UPRIGHT_WIDTH_SHARE,
} from './concertHud.data';
import type { HudBox, HudView } from './concertHudLayout';

/** The corner the page's pill may cover, as a box on screen `v` (never smaller than the sideways box). */
export function pillBox(v: HudView): HudBox {
  const w = v.right - v.left;
  const h = v.bottom - v.top;
  return {
    x: v.left,
    y: v.top,
    width: v.portrait
      ? Math.max(PILL_SIDEWAYS.width, w * PILL_UPRIGHT_WIDTH_SHARE)
      : PILL_SIDEWAYS.width,
    height: v.portrait
      ? Math.max(PILL_SIDEWAYS.height, h * PILL_UPRIGHT_HEIGHT_SHARE)
      : PILL_SIDEWAYS.height,
  };
}

/** The leader's spot on screen `v`: left edge, just under the pill. */
export function concertLeaderSpotOn(v: HudView): LeaderSpot {
  const pill = pillBox(v);
  const cageWidth = LEADER_CAGE_H * CAGE_ASPECT;
  return {
    x: v.left + LEADER_CAGE_EDGE + cageWidth / 2,
    footY: pill.y + pill.height + LEADER_CAGE_GAP + LEADER_CAGE_H,
    height: Math.min(LEADER_HEIGHT, LEADER_CAGE_H),
    cageWidth,
    cageHeight: LEADER_CAGE_H,
  };
}

/** The leader's spot on the live screen. */
export function concertLeaderSpot(_wallBottom: number): LeaderSpot {
  return concertLeaderSpotOn(view);
}

/** The spot for the place `worldId`. */
export function concertLeaderSpotFor(worldId: string): LeaderSpot {
  return concertLeaderSpot(wallBottomFor(worldId));
}
