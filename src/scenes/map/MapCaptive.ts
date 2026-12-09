/**
 * A bandleader still locked in its cage, small, beside the landmark of the place the player is
 * steered to next: a pale sketch of the creature standing on the cage's floor, the cage's front
 * over it with its three padlocks, rattling now and then, so the map also says "rescue me". The
 * same cage pictures as the Show's (`show/cageArt`); one small picture pair, nothing for other places.
 */

import Phaser from 'phaser';

import { bandleaderFor, leaderPictureKey } from '../../entities/bandleader/bandleader.data';
import { widthAtHeight } from '../../utils/onDemandArt';
import { cageKeys } from '../show/cageArt';
import {
  CAGE_ASPECT,
  PADLOCK_ASPECT,
  PADLOCK_HEIGHT_SHARE,
  RATTLE_DEG,
  creatureFeet,
  creatureFitHeight,
  padlockSpot,
} from '../show/cageRules';
import { MAP_CAGE_HEIGHT } from './captiveRules';
import type { Point } from './mapRules';
import { addSketchTexture, type PictureSource } from '../show/sketchTexture';

/** It rattles for this long every this often, ms. */
const RATTLE_EVERY_MS = 3200;
const RATTLE_MS = 80;
const RATTLE_TIMES = 3;
const SKETCH_KEY = 'map-captive-sketch-';
/** A bandleader teased beyond the next place fades in and out over this long, ms, and rattles once on arriving. */
const FADE_MS = 360;

/** Which cage: the next place's (rattles now and then) or one teased as Granny walks by (fades, rattles once). */
export type CaptiveKind = 'cage' | 'tease';

let made = 0;

export class MapCaptive {
  private readonly _box: Phaser.GameObjects.Container;
  private readonly _sketchKey: string;
  private readonly _timer: Phaser.Time.TimerEvent | null;

  constructor(
    private readonly _scene: Phaser.Scene,
    parent: Phaser.GameObjects.Container,
    placeId: string,
    offset: Point,
    readonly kind: CaptiveKind = 'cage',
  ) {
    const keys = cageKeys(_scene);
    const width = MAP_CAGE_HEIGHT * CAGE_ASPECT;
    const parts: Phaser.GameObjects.GameObject[] = [];
    const cage = (key: string): Phaser.GameObjects.Image =>
      _scene.add.image(0, 0, key).setOrigin(0.5, 1).setDisplaySize(width, MAP_CAGE_HEIGHT);
    parts.push(cage(keys.back));
    const def = bandleaderFor(placeId);
    this._sketchKey = `${SKETCH_KEY}${placeId}-${made++}`;
    const pic = def ? leaderPictureKey(def, true, (k) => _scene.textures.exists(k)) : null;
    if (pic) {
      const source = _scene.textures.get(pic).getSourceImage() as PictureSource;
      if (
        addSketchTexture(_scene, this._sketchKey, source, source.width, source.height, 'stretch')
      ) {
        const aspect = widthAtHeight(_scene, pic, 1);
        const height = creatureFitHeight(width, MAP_CAGE_HEIGHT, aspect);
        const feet = creatureFeet(0, 0, width, MAP_CAGE_HEIGHT);
        parts.push(
          _scene.add
            .image(feet.x, feet.y, this._sketchKey)
            .setOrigin(0.5, 1)
            .setDisplaySize(height * aspect, height),
        );
      }
    }
    parts.push(cage(keys.front));
    const lockH = MAP_CAGE_HEIGHT * PADLOCK_HEIGHT_SHARE;
    for (let i = 0; i < 3; i += 1) {
      const at = padlockSpot(i, width, MAP_CAGE_HEIGHT);
      parts.push(
        _scene.add.image(at.x, at.y, keys.padlock).setDisplaySize(lockH * PADLOCK_ASPECT, lockH),
      );
    }
    this._box = _scene.add.container(offset.x, offset.y, parts);
    parent.add(this._box);
    if (kind === 'tease') {
      this._box.setAlpha(0);
      _scene.tweens.add({
        targets: this._box,
        alpha: 1,
        duration: FADE_MS,
        onComplete: () => this._rattle(),
      });
    }
    this._timer =
      kind === 'cage'
        ? _scene.time.addEvent({
            delay: RATTLE_EVERY_MS,
            loop: true,
            callback: () => this._rattle(),
          })
        : null;
  }

  /** Fades away and then destroys itself (a teased cage when Granny walks off). */
  fadeOut(): void {
    this._timer?.remove();
    this._scene.tweens.killTweensOf(this._box);
    this._scene.tweens.add({
      targets: this._box,
      alpha: 0,
      duration: FADE_MS,
      onComplete: () => this.destroy(),
    });
  }

  destroy(): void {
    this._timer?.remove();
    this._scene.tweens.killTweensOf(this._box);
    this._box.destroy();
    if (this._scene.textures.exists(this._sketchKey)) this._scene.textures.remove(this._sketchKey);
  }

  private _rattle(): void {
    this._scene.tweens.add({
      targets: this._box,
      angle: RATTLE_DEG,
      duration: RATTLE_MS,
      yoyo: true,
      repeat: RATTLE_TIMES * 2 - 1,
      onComplete: () => this._box.setAngle(0),
    });
  }
}
