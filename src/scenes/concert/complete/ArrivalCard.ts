/**
 * The title card when the bus reaches the next place: its name, big, over a plate, with its number
 * ("2 / 25") and a coloured medal-sized pin, popping in with a ring, a cheer and a short fanfare
 * while the place's colour grows in and the Concert beneath finishes loading. It stays until the
 * overlay fades. A baked plate, two texts, nothing per frame.
 */

import Phaser from 'phaser';

import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { playUpgrade } from '../../../audio/SFX';
import { WORLD_DEFS } from '../../../entities/world/world.data';
import { addBaked, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import { EASE } from '../../../utils/tween';
import { textStyle } from '../../../utils/typography';
import { view } from '../../../utils/view';
import type { ClimaxFx } from '../../show/climax/ClimaxFx';
import { ARRIVAL, COMPLETE_DEPTH } from './complete.data';
import { badgeText } from './completeRules';

const PLATE_KEY = 'complete-arrival-plate';
const OUTLINE = 5;
const RADIUS = 36;
const NAME_RISE = 22;
const NUMBER_DROP = 34;
const FIT = 0.88;

export class ArrivalCard {
  private readonly _parts: Phaser.GameObjects.GameObject[] = [];

  constructor(private readonly _scene: Phaser.Scene) {}

  /** Shows the card for place number `n` (its id `placeId`). */
  show(n: number, placeId: string, fx: ClimaxFx): void {
    const scene = this._scene;
    const { width, height } = ARRIVAL;
    bakeGraphicsRect(scene, PLATE_KEY, width / 2 + OUTLINE, height / 2 + OUTLINE, (g) => {
      g.fillStyle(COLOUR.ink, 1);
      g.fillRoundedRect(
        -width / 2 - OUTLINE,
        -height / 2 - OUTLINE,
        width + OUTLINE * 2,
        height + OUTLINE * 2,
        RADIUS + OUTLINE,
      );
      g.fillStyle(COLOUR.cloud, 1);
      g.fillRoundedRect(-width / 2, -height / 2, width, height, RADIUS);
    });
    const x = view.centreX;
    const y = view.top + ARRIVAL.fromTop + height / 2;
    const name = WORLD_DEFS.find((w) => w.id === placeId)?.name ?? '';
    const plate = addBaked(scene, PLATE_KEY).setPosition(x, y).setDepth(COMPLETE_DEPTH.card);
    const title = scene.add
      .text(x, y - NAME_RISE, name, textStyle('displayL', COLOUR_HEX.sunnyGold, COLOUR_HEX.ink))
      .setOrigin(0.5)
      .setDepth(COMPLETE_DEPTH.card + 1);
    title.setScale(Math.min(1, (width * FIT) / title.width));
    const number = scene.add
      .text(x, y + NUMBER_DROP, badgeText(n), textStyle('displayM', COLOUR_HEX.ink, COLOUR_HEX.ink))
      .setOrigin(0.5)
      .setDepth(COMPLETE_DEPTH.card + 1);
    this._parts.push(plate, title, number);
    for (const part of [plate, title, number]) {
      const to = part.scaleX;
      part.setScale(0);
      scene.tweens.add({ targets: part, scale: to, duration: ARRIVAL.popMs, ease: EASE.bouncy });
    }
    fx.ringAt(x, y, ARRIVAL.ringReach);
    fx.glowAt(x, y, ARRIVAL.ringReach);
    playUpgrade(3);
    audioOrchestra.accent('cheer');
  }

  destroy(): void {
    for (const part of this._parts) part.destroy();
    this._parts.length = 0;
  }
}
