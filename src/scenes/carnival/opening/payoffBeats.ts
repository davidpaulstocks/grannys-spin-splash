/** The payoff's pieces (`OpeningStory`): where he is at each moment, his bang on the cage, and FREE <NAME>! with the hand. */

import type Phaser from 'phaser';

import { waterSound } from '../../../audio/WaterSound';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import type { CageHand } from '../CageHand';
import { goalbarActive } from '../goalbar/goalbarActive';
import { BANNER } from '../purpose/purpose.data';
import { shoutFree } from '../purpose/freeBanner';
import { noteBanner } from '../purpose/signals';
import type { ScenePieces } from '../sceneHosts';
import { ACTOR, PAYOFF } from './opening.data';
import type { Look } from './OpeningActor';
import { smooth, type PayoffAt } from './openingRules';

interface Spot {
  readonly x: number;
  readonly y: number;
  readonly h: number;
}

export interface PayoffPose {
  x: number;
  y: number;
  rot: number;
  scale: number;
  flap: number;
  look: Look;
  alpha: number;
}

/** Where he is `ms` into the payoff (`p` its beats), `h` tall, beside the corner cage at `home`. */
export function payoffPose(p: PayoffAt, ms: number, h: number, home: Spot): PayoffPose {
  const t = ms / 1000;
  const stand = { x: home.x + home.h * 0.5 + h * ACTOR.besideDx, y: home.y };
  const from = { x: view.right + h, y: view.top - h * 0.5 };
  const s = smooth(p.swoopK);
  const e = smooth(p.exitK);
  let x = from.x + (stand.x - from.x) * s - p.lunge * ACTOR.lungePx;
  let y = from.y + (stand.y - from.y) * s;
  x += (view.left + view.width * 0.55 - x) * e;
  y += (view.top - h * ACTOR.exitUp - y) * e * e;
  // Shaken when he lands (a padlock has just popped), cross when he bangs.
  const tremble = p.taps === 0 && p.swoopK >= 1 ? Math.sin(t * 70) * ACTOR.tremblePx : 0;
  const flying = p.exitK > 0 || p.swoopK < 1;
  return {
    x: x + tremble,
    y,
    rot: -0.15 * p.lunge,
    scale: 1 - 0.3 * e,
    flap: flying ? 1 - ACTOR.flapDepth * Math.abs(Math.sin(t * ACTOR.flapPerS * Math.PI)) : 1,
    look: p.lunge > 0 || p.taps > 0 ? 'cross' : 'shaken',
    alpha: 1 - Math.max(0, e - 0.6) / 0.4,
  };
}

/** He bangs on the cage: it rattles and clanks; at the first bang the band is silenced and the colour drains. */
export function bangCage(pieces: ScenePieces, home: Spot, i: number): void {
  const arc = pieces.arc();
  arc?.setShake(PAYOFF.rattlePx);
  pieces.scene.time.delayedCall(PAYOFF.rattleMs, () => arc?.setShake(0));
  pieces.fx().ring(home.x, home.y, 1.2 + i * 0.3, COLOUR.cloud);
  pieces.fx().kick(false);
  waterSound.impact('metal', 0, 0.8 + i * 0.2);
  if (i === 0)
    pieces.drama()?.play([
      { t: 0, action: 'suck' },
      { t: 120, action: 'drain' },
    ]);
}

/** FREE <NAME>! with the caged friend's face, and the hand on the cage (the level badge waits for the banner: `levelBadgeGate`). */
export function freeTheBand(
  scene: Phaser.Scene,
  hand: CageHand,
  home: Spot,
  placeId: string,
): void {
  shoutFree(placeId, true);
  noteBanner(scene, scene.time.now);
  if (!goalbarActive()) hand.show(home.x, home.y + home.h * 0.35);
  scene.time.delayedCall(BANNER.handMs, () => hand.hide());
}
