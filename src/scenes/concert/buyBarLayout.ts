/**
 * Where the barrel rig and the wall's buy targets stand (pure: it reads only the view, so it is
 * unit-tested). The rig stands at the bottom centre; the wall is the only place to buy, so there
 * are no corner buttons, only the rig's footprint (the blaster's tap target) and the safe margins
 * every target keeps from the screen's edges.
 */

import { RIG_HEIGHT_SHARE, RIG_HEIGHT_SHARE_UPRIGHT } from '../show/rig/rigRules';
import { MIN_TAP } from '../../ui/menu/menuFrame';
import { view } from '../../utils/view';

export interface BuyRect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** The widest the rig's picture is, as a share of its height (the pistol's 665 by 760). */
const RIG_ASPECT = 665 / 760;
/** The reserved chip's side. */
export const CHIP_SIZE = 128;
/**
 * The least a target keeps from every screen edge, logical px: 32 is 18 CSS px on a phone held
 * upright (720 logical across about 414 CSS px), so a thumb never has to reach into a corner or
 * the browser's rounded edge.
 */
export const BUY_SAFE_MARGIN = 32;
/** Sideways the wall's rows leave no more than this under the targets (24 logical is 16 CSS px on a phone held sideways). */
export const BUY_BOTTOM_SIDEWAYS = 24;

/** The barrel rig's resting footprint (wider than it is when it turns): the blaster's tap target. */
export function rigFootprint(): BuyRect {
  const height = view.height * (view.portrait ? RIG_HEIGHT_SHARE_UPRIGHT : RIG_HEIGHT_SHARE);
  const half = (height * RIG_ASPECT) / 2;
  return { x: view.centreX - half, y: view.bottom - height, width: half * 2, height };
}

/** The smallest a tap target may be: the menus' rule, re-exported so a test can name it. */
export const BUY_MIN_TAP = MIN_TAP;
