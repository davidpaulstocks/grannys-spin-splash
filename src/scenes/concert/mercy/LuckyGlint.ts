/** The glint when a stalled padlock breaks by itself: a big gold LUCKY! over the middle of the stage and a burst. */

import Phaser from 'phaser';

import { COLOUR_HEX } from '../../../utils/colour';
import { textStyle } from '../../../utils/typography';
import { view } from '../../../utils/view';
import type { ConcertKit } from '../concertKit.types';
import { LUCKY_POP, LUCKY_WORD } from './stall.data';

const BURST_RADIUS = 160;
const RISE_PX = 70;
const SETTLE_MS = 180;

/** Plays the pop for the padlock breaking by itself: centred, big, held for a second. */
export function luckyGlint(kit: ConcertKit, _placeId: string, _n: number): void {
  const scene = kit.scene;
  const x = view.centreX;
  const y = view.centreY;
  const text = scene.add
    .text(x, y, LUCKY_WORD, textStyle('displayXL', COLOUR_HEX.sunnyGold, COLOUR_HEX.ink))
    .setOrigin(0.5)
    .setDepth(LUCKY_POP.depth)
    .setScale(0.3);
  scene.tweens.add({
    targets: text,
    scale: LUCKY_POP.scale,
    duration: SETTLE_MS,
    ease: 'Back.Out',
  });
  scene.tweens.add({
    targets: text,
    y: y - RISE_PX,
    alpha: 0,
    delay: LUCKY_POP.holdMs,
    duration: LUCKY_POP.fadeMs,
    ease: Phaser.Math.Easing.Quadratic.In,
    onComplete: () => text.destroy(),
  });
  kit.fx.burstAt(x, y, BURST_RADIUS);
}
