/**
 * Granny's bloomers on screen: the line flaps in from the side and the bloomers hang over what they
 * cover, fluttering; water loosens them (they swing wilder) until they are knocked off and fly away
 * spinning with a boing; an untouched pair slips off the line and drops.
 */

import type Phaser from 'phaser';

import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { waterSound } from '../../../audio/WaterSound';
import { BAKED_SCALE } from '../../../utils/bake';
import { view } from '../../../utils/view';
import { BLOOMERS_FLAP_DEG, BLOOMERS_FLAP_HZ, ENEMY_BADGE_DEPTH, ENEMY_DEPTH } from './enemy.data';
import { BIT_KEY, bakeEnemyBits } from './splatArt';
import { bakeBloomers } from './bloomersArt';
import type { EnemyLook, LeaveHow } from './EnemyLook';

/** The pair drawn in the picture is about this wide, px, so the scale can fit it to the group. */
const PAIR_WIDTH_PX = 228;
/** The line hangs this much above the group's top, as a share of its radius. */
const HANG_ABOVE = 1.15;
/** The picture's hang point (the line) sits this far down it, as a share of its height. */
const HANG_ORIGIN_Y = 0.06;
/** The pair is drawn a little larger than the group so it hangs over all of it. */
const COVER_FIT = 1.3;
const SLIDE_IN_MS = 420;
const SWING_PER_PROGRESS = 2.4;

export class BloomersLook implements EnemyLook {
  private readonly _picture: Phaser.GameObjects.Image;
  private readonly _badge: Phaser.GameObjects.Image;
  private readonly _slide = { x: 1 };
  private readonly _side: number;
  private _x = 0;
  private _y = 0;
  private _radius = 60;
  private _gone = false;

  constructor(private readonly _scene: Phaser.Scene) {
    bakeEnemyBits(_scene);
    this._picture = _scene.add
      .image(0, 0, bakeBloomers(_scene))
      .setOrigin(0.5, HANG_ORIGIN_Y)
      .setDepth(ENEMY_DEPTH)
      .setAlpha(0);
    this._badge = _scene.add.image(0, 0, BIT_KEY.badge).setScale(BAKED_SCALE).setAlpha(0);
    this._badge.setDepth(ENEMY_BADGE_DEPTH);
    this._side = Math.random() < 0.5 ? -1 : 1;
  }

  arrive(): void {
    this._picture.setAlpha(1);
    this._scene.tweens.add({
      targets: this._slide,
      x: { from: 1, to: 0 },
      duration: SLIDE_IN_MS,
      ease: 'Back.easeOut',
    });
    waterSound.impact('wood', (this._x - view.centreX) / (view.width / 2), 0.7);
    this._badge.setAlpha(1).setScale(0);
    this._scene.tweens.add({
      targets: this._badge,
      scale: BAKED_SCALE * 1.2,
      duration: 200,
      ease: 'Back.easeOut',
    });
    this._scene.tweens.add({ targets: this._badge, alpha: 0, delay: 1500, duration: 300 });
  }

  place(x: number, y: number, radius: number): void {
    this._x = x;
    this._y = y;
    this._radius = radius;
  }

  tick(progress: number, ageMs: number, nagging: boolean, leaving: boolean): void {
    if (this._gone) return;
    const fit = (this._radius * 2 * COVER_FIT) / PAIR_WIDTH_PX;
    const swing =
      BLOOMERS_FLAP_DEG * (1 + progress * SWING_PER_PROGRESS + (nagging || leaving ? 1.2 : 0));
    const flap = Math.sin((ageMs / 1000) * BLOOMERS_FLAP_HZ * Math.PI * 2);
    const hang = this._y - this._radius * HANG_ABOVE;
    this._picture
      .setScale(BAKED_SCALE * fit * (1 + 0.04 * flap))
      .setAngle(flap * swing)
      .setPosition(this._x + this._side * this._slide.x * view.width * 0.6, hang)
      .setAlpha(leaving ? 0.55 + 0.25 * Math.sin(ageMs / 70) : 1);
    this._badge.setPosition(this._x, hang - 24);
  }

  leave(how: LeaveHow, done: () => void): void {
    if (this._gone) return;
    this._gone = true;
    const scene = this._scene;
    this._badge.setAlpha(0);
    if (how === 'knocked') {
      waterSound.impact('wood', 0, 1);
      audioOrchestra.accent('cheer');
      scene.tweens.add({
        targets: this._picture,
        x: this._picture.x - this._side * view.width * 0.7,
        y: this._picture.y - 340,
        angle: this._picture.angle - this._side * 900,
        scale: this._picture.scaleX * 0.5,
        alpha: 0,
        duration: 900,
        ease: 'Back.easeIn',
        onComplete: done,
      });
      // The boing: a squash and stretch at the start of the throw.
      scene.tweens.add({
        targets: this._picture,
        scaleY: this._picture.scaleY * 1.35,
        duration: 120,
        yoyo: true,
      });
    } else {
      scene.tweens.add({
        targets: this._picture,
        y: this._picture.y + 260,
        angle: this._picture.angle + 40,
        alpha: 0,
        duration: 600,
        ease: 'Quad.easeIn',
        onComplete: done,
      });
    }
  }

  destroy(): void {
    this._scene.tweens.killTweensOf([this._picture, this._badge, this._slide]);
    this._picture.destroy();
    this._badge.destroy();
  }
}
