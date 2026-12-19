/**
 * The road ahead of the tour bus: a mystery chest standing on the road when the next prize is near
 * (the chest picture in solid Ink with a gold "?" over it and sparkles rising), so a child sees
 * something worth driving toward before the next town shows. Drawn from the bus's own chest
 * picture and the path's baked spark; nothing is redrawn live.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import { textStyle } from '../../../utils/typography';
import { chestKey } from '../busArt';
import { AHEAD } from '../path/path.data';
import { bakePathArt, PATH_ART } from '../path/pathStripArt';
import { routePoint, type BusRoute } from './busMapRoute';

const SPARKLE_RISE = 40;
const SPARKLE_MS = 800;
const SILHOUETTE_ALPHA = 0.85;

export class BusAhead {
  private readonly _parts: Phaser.GameObjects.GameObject[] = [];
  private readonly _timer: Phaser.Time.TimerEvent;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _parent: Phaser.GameObjects.Container,
    route: BusRoute,
    oneMore: boolean,
  ) {
    // The path strip's baked spark belongs to the Concert's scene: make sure it exists here too (else Phaser's green missing-texture box rises off the chest).
    bakePathArt(_scene);
    const at = routePoint(route, AHEAD.chestAt);
    const chest = _scene.add.image(at.x, at.y, chestKey(_scene, false)).setOrigin(0.5, 1);
    chest
      .setScale(AHEAD.chestHeight / chest.height)
      .setTintFill(COLOUR.ink)
      .setAlpha(SILHOUETTE_ALPHA);
    const mark = _scene.add
      .text(
        at.x,
        at.y - AHEAD.chestHeight * 0.45,
        '?',
        textStyle('displayL', COLOUR_HEX.sunnyGold, COLOUR_HEX.ink),
      )
      .setOrigin(0.5);
    _parent.add([chest, mark]);
    this._parts.push(chest, mark);
    _scene.tweens.add({
      targets: [chest, mark],
      y: `-=${6}`,
      duration: oneMore ? 260 : 420,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.InOut',
    });
    this._timer = _scene.time.addEvent({
      delay: oneMore ? AHEAD.sparkleMs / 2 : AHEAD.sparkleMs,
      loop: true,
      callback: () => this._sparkle(at.x, at.y - AHEAD.chestHeight / 2),
    });
  }

  /** A star rises off the chest and fades. */
  private _sparkle(x: number, y: number): void {
    const a = Math.random() * Math.PI * 2;
    const r = AHEAD.chestHeight * 0.5;
    const star = this._scene.add
      .image(x + Math.cos(a) * r, y + Math.sin(a) * r, PATH_ART.spark)
      .setScale(BAKED_SCALE * 0.9);
    this._parent.add(star);
    this._scene.tweens.add({
      targets: star,
      y: star.y - SPARKLE_RISE,
      alpha: 0,
      duration: SPARKLE_MS,
      onComplete: () => star.destroy(),
    });
  }

  /** Takes the chest and its sparkles away. */
  destroy(): void {
    this._timer.remove();
    for (const p of this._parts) {
      this._scene.tweens.killTweensOf(p);
      p.destroy();
    }
    this._parts.length = 0;
  }
}
