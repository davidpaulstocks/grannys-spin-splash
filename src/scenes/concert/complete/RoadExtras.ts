/**
 * Small things on the road that make the drive feel like going somewhere: a gold pin with the
 * next place's number standing over it from the moment the bus sets off, and a few coins strewn
 * along the way that pop and rise as the bus passes. Purely cosmetic: nothing is paid. They live in the
 * map's own container, so they scroll with the painting.
 */

import type Phaser from 'phaser';

import { playUpgrade } from '../../../audio/SFX';
import { addBaked, BAKED_SCALE } from '../../../utils/bake';
import { COLOUR_HEX } from '../../../utils/colour';
import { EASE } from '../../../utils/tween';
import { textStyle } from '../../../utils/typography';
import { CLIMAX_ART } from '../../show/climax/climaxArt';
import type { BusRoute } from '../bus/busMapRoute';
import { routePoint } from '../bus/busMapRoute';
import { DEST_ARROW, ROAD } from './complete.data';
import { COMPLETE_ART } from './completeArt';
import { scoopProgress } from './completeRules';

const PIN_DRAWN = 68;
const ARROW_DRAWN = 64;
const COIN_DRAWN = 32;
const BOB = 8;
const BOB_MS = 420;
const PIN_TEXT_LIFT = 8;

interface Scoop {
  readonly at: number;
  readonly image: Phaser.GameObjects.Image;
  taken: boolean;
}

export class RoadExtras {
  private readonly _scoops: Scoop[] = [];
  private _pin: Phaser.GameObjects.Image | null = null;
  private _pinText: Phaser.GameObjects.Text | null = null;
  private _arrow: Phaser.GameObjects.Image | null = null;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _add: (object: Phaser.GameObjects.GameObject) => void,
    route: BusRoute,
    nextNumber: number,
  ) {
    for (const at of scoopProgress(route.stopAt)) {
      const p = routePoint(route, at);
      const image = addBaked(_scene, CLIMAX_ART.coin)
        .setPosition(p.x, p.y)
        .setScale(BAKED_SCALE * (ROAD.scoopShown / COIN_DRAWN));
      this._add(image);
      this._scoops.push({ at, image, taken: false });
    }
    if (!route.toIsPlace) return;
    const to = route.toLandmark;
    const y = to.y - ROAD.pinRise;
    this._pin = addBaked(_scene, COMPLETE_ART.pin)
      .setPosition(to.x, y)
      .setScale(BAKED_SCALE * (ROAD.pinHeight / PIN_DRAWN));
    this._pinText = _scene.add
      .text(
        to.x,
        y - PIN_TEXT_LIFT,
        String(nextNumber),
        textStyle('displayM', COLOUR_HEX.ink, COLOUR_HEX.ink),
      )
      .setOrigin(0.5);
    this._add(this._pin);
    this._add(this._pinText);
    // A bobbing arrow over the pin says where the bus is heading.
    this._arrow = addBaked(_scene, COMPLETE_ART.arrow)
      .setPosition(to.x, y - DEST_ARROW.lift)
      .setScale(BAKED_SCALE * (DEST_ARROW.drawn / ARROW_DRAWN));
    this._add(this._arrow);
    _scene.tweens.add({
      targets: this._arrow,
      y: `+=${DEST_ARROW.bob}`,
      duration: DEST_ARROW.bobMs,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.InOut',
    });
    _scene.tweens.add({
      targets: [this._pin, this._pinText],
      y: `-=${BOB}`,
      duration: BOB_MS,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.InOut',
    });
  }

  /** The bus is at progress `p`: coins it has passed pop. */
  update(p: number): void {
    for (const scoop of this._scoops) {
      if (scoop.taken || p < scoop.at) continue;
      scoop.taken = true;
      playUpgrade(1);
      this._scene.tweens.add({
        targets: scoop.image,
        y: scoop.image.y - ROAD.scoopRise,
        scale: scoop.image.scaleX * 1.6,
        alpha: 0,
        duration: ROAD.scoopRiseMs,
        ease: EASE.standardOut,
        onComplete: () => scoop.image.destroy(),
      });
    }
  }

  /** The pin comes down (the bus has arrived and the title card takes over). */
  clearPin(): void {
    if (!this._pin) return;
    this._scene.tweens.killTweensOf([this._pin, this._pinText, this._arrow]);
    this._arrow?.destroy();
    this._arrow = null;
    this._pin.destroy();
    this._pinText?.destroy();
    this._pin = null;
    this._pinText = null;
  }

  destroy(): void {
    this.clearPin();
    for (const s of this._scoops) {
      this._scene.tweens.killTweensOf(s.image);
      if (s.image.active) s.image.destroy();
    }
    this._scoops.length = 0;
  }
}
