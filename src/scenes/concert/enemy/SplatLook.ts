/**
 * The dirt splat on screen: it lands with a squash, a camera shake, a brown flash and flung
 * droplets (and a danger badge for a moment); sits thick over what it covers with drips sliding
 * slowly down it; thins, shrinks and runs as water lands; and washes away in a cascade of drips
 * under a rainbow shine, or dries and flakes off.
 */

import type Phaser from 'phaser';

import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { waterSound } from '../../../audio/WaterSound';
import { LOW_POWER } from '../../../config';
import { BAKED_SCALE } from '../../../utils/bake';
import { view } from '../../../utils/view';
import {
  BADGE_MS,
  DRIP_EVERY_MS,
  ENEMY_BADGE_DEPTH,
  ENEMY_DEPTH,
  IMPACT_DROPLETS,
  SPLAT_BODY_RADIUS_PX,
  SPLAT_FLASH_MS,
  SPLAT_SHAKE,
  WASH_DROPLETS,
  type SplatColour,
} from './enemy.data';
import { thinning } from './enemyRules';
import { fling, slideDrip } from './enemyFx';
import type { EnemyLook, LeaveHow } from './EnemyLook';
import { BIT_KEY, bakeEnemyBits, bakeSplat } from './splatArt';

/** How much of the picture's body radius covers the group: a little over, so the rim clears the instruments. */
const COVER_SLACK = 1.12;
const SHIVER_PX = 4;
const SHIVER_HZ = 22;
const WOBBLE_PX = 2;
const DOWN = Math.PI / 2;

export class SplatLook implements EnemyLook {
  private readonly _box: Phaser.GameObjects.Container;
  private readonly _shine: Phaser.GameObjects.Image;
  private readonly _badge: Phaser.GameObjects.Image;
  private readonly _colour: SplatColour;
  private readonly _pop = { sx: 1.7, sy: 1.7 };
  private _x = 0;
  private _y = 0;
  private _radius = 60;
  private _dripMs = 0;
  private _gone = false;

  constructor(
    private readonly _scene: Phaser.Scene,
    variant: number,
    colour: SplatColour,
  ) {
    this._colour = colour;
    bakeEnemyBits(_scene);
    const picture = _scene.add
      .image(0, 0, bakeSplat(_scene, variant, colour))
      .setScale(BAKED_SCALE);
    this._box = _scene.add.container(0, 0, [picture]).setDepth(ENEMY_DEPTH).setAlpha(0);
    this._shine = _scene.add.image(0, 0, BIT_KEY.shine).setScale(BAKED_SCALE).setAlpha(0);
    this._shine.setDepth(ENEMY_DEPTH + 3);
    this._badge = _scene.add.image(0, 0, BIT_KEY.badge).setScale(BAKED_SCALE).setAlpha(0);
    this._badge.setDepth(ENEMY_BADGE_DEPTH + 3);
  }

  arrive(): void {
    const scene = this._scene;
    this._box.setAlpha(1);
    scene.tweens.add({
      targets: this._pop,
      sx: { from: 1.7, to: 1 },
      sy: { from: 0.55, to: 1 },
      duration: 280,
      ease: 'Back.easeOut',
    });
    fling(scene, {
      key: BIT_KEY.drop(this._colour),
      x: this._x,
      y: this._y,
      count: IMPACT_DROPLETS,
      angle: 0,
      spread: Math.PI,
      speed: { min: 260, max: 560 },
      gravity: 900,
      ms: 700,
      size: 1.2,
    });
    if (!LOW_POWER) {
      scene.cameras.main.shake(SPLAT_SHAKE.ms, SPLAT_SHAKE.strength);
      scene.cameras.main.flash(SPLAT_FLASH_MS, 90, 60, 30, true);
    }
    waterSound.impact('skin', (this._x - view.centreX) / (view.width / 2), 1);
    // The danger cue: a badge that pops above it and goes.
    this._badge
      .setPosition(this._x, this._y - this._radius - 30)
      .setAlpha(1)
      .setScale(0);
    scene.tweens.add({
      targets: this._badge,
      scale: BAKED_SCALE * 1.4,
      duration: 200,
      ease: 'Back.easeOut',
    });
    scene.tweens.add({
      targets: this._badge,
      alpha: 0,
      delay: BADGE_MS,
      duration: 300,
    });
  }

  place(x: number, y: number, radius: number): void {
    this._x = x;
    this._y = y;
    this._radius = radius;
  }

  tick(progress: number, ageMs: number, nagging: boolean, leaving: boolean, deltaMs: number): void {
    if (this._gone) return;
    const thin = thinning(progress);
    const fit = (this._radius * COVER_SLACK) / SPLAT_BODY_RADIUS_PX;
    const wobble = Math.sin(ageMs / 260) * WOBBLE_PX * (0.3 + progress);
    const shiver = nagging ? Math.sin((ageMs / 1000) * SHIVER_HZ * Math.PI * 2) * SHIVER_PX : 0;
    this._box.setPosition(this._x + shiver, this._y + wobble);
    this._box.setScale(fit * thin.scale * this._pop.sx, fit * thin.scale * this._pop.sy);
    // A drying splat goes pale and flickers before it leaves.
    this._box.setAlpha(leaving ? thin.alpha * (0.6 + 0.2 * Math.sin(ageMs / 60)) : thin.alpha);
    this._badge.setPosition(this._x, this._y - this._radius - 30);
    this._dripMs += deltaMs;
    const every = DRIP_EVERY_MS.rest + (DRIP_EVERY_MS.thin - DRIP_EVERY_MS.rest) * progress;
    if (this._dripMs >= every) {
      this._dripMs = 0;
      const a = Math.random() * Math.PI * 0.8 + Math.PI * 0.1;
      slideDrip(
        this._scene,
        BIT_KEY.drop(this._colour),
        this._x + Math.cos(a) * this._radius * 0.75,
        this._y + Math.sin(a) * this._radius * 0.8,
      );
    }
  }

  leave(how: LeaveHow, done: () => void): void {
    if (this._gone) return;
    this._gone = true;
    const scene = this._scene;
    scene.tweens.killTweensOf(this._badge);
    this._badge.setAlpha(0);
    if (how === 'washed') {
      fling(scene, {
        key: BIT_KEY.drop(this._colour),
        x: this._x,
        y: this._y,
        count: WASH_DROPLETS,
        angle: DOWN,
        spread: 1.1,
        speed: { min: 80, max: 360 },
        gravity: 1100,
        ms: 900,
        size: 1.1,
        stagger: 380,
      });
      waterSound.impact('glass', (this._x - view.centreX) / (view.width / 2), 0.9);
      audioOrchestra.accent('cheer');
      this._shine
        .setPosition(this._x, this._y)
        .setAlpha(0.9)
        .setScale(BAKED_SCALE * 0.4);
      scene.tweens.add({
        targets: this._shine,
        scale: BAKED_SCALE * (this._radius / 70),
        alpha: 0,
        duration: 700,
        ease: 'Quad.easeOut',
      });
      // The mass runs down and thins to nothing.
      scene.tweens.add({
        targets: this._box,
        y: this._y + this._radius * 0.6,
        scaleY: this._box.scaleY * 1.5,
        scaleX: this._box.scaleX * 0.6,
        alpha: 0,
        duration: 520,
        ease: 'Quad.easeIn',
        onComplete: () => {
          done();
        },
      });
    } else {
      fling(scene, {
        key: BIT_KEY.flake(this._colour),
        x: this._x,
        y: this._y,
        count: 14,
        angle: DOWN,
        spread: Math.PI * 0.8,
        speed: { min: 20, max: 140 },
        gravity: 500,
        ms: 1000,
        size: 1,
        stagger: 300,
      });
      scene.tweens.add({
        targets: this._box,
        alpha: 0,
        duration: 450,
        onComplete: () => {
          done();
        },
      });
    }
  }

  destroy(): void {
    this._scene.tweens.killTweensOf([this._box, this._shine, this._badge, this._pop]);
    this._box.destroy();
    this._shine.destroy();
    this._badge.destroy();
  }
}
