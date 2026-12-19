/** The glint when a stalled padlock breaks by itself: a LUCKY! pop and a burst on the padlock. */

import { COLOUR_HEX } from '../../../utils/colour';
import { view } from '../../../utils/view';
import { concertLeaderSpotFor } from '../concertLeaderSpot';
import type { ConcertKit } from '../concertKit.types';
import { padlockPoint } from '../padlockRules';
import { popText } from '../motion/wave/waveFx';
import { LUCKY_WORD } from './stall.data';

const RISE_PX = 60;
const BURST_RADIUS = 70;
/** The word keeps this far inside the screen's edges, px (a cage stands near the left edge). */
const EDGE_PX = 110;

/** Plays the glint on padlock `n` of the place `placeId`. */
export function luckyGlint(kit: ConcertKit, placeId: string, n: number): void {
  const at = padlockPoint(concertLeaderSpotFor(placeId), n);
  const x = Math.min(view.right - EDGE_PX, Math.max(view.left + EDGE_PX, at.x));
  popText(kit.scene, x, at.y - RISE_PX, LUCKY_WORD, COLOUR_HEX.sunnyGold, true);
  kit.fx.burstAt(at.x, at.y, BURST_RADIUS);
}
