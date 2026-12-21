/**
 * The pictures of the bandleader's arc (lane 5): the spark's comet, a padlock's burst, the cage's
 * pieces, the landing and the sniffle's tear. Wraps the show's `ClimaxFx` (its particle pool is
 * capped, and a phone gets a third of it) and adds nothing of its own to the camera: shake, flash
 * and hit-stop go through calm/.
 */

import type Phaser from 'phaser';

import { waterSound } from '../../../audio/WaterSound';
import { addBaked, bakeGraphics } from '../../../utils/bake';
import { shatterCage } from '../../show/climax/CageShatter';
import { LOCK_BREAK, SHATTER } from '../../show/climax/climax.data';
import { CLIMAX_ART } from '../../show/climax/climaxArt';
import { ClimaxFx } from '../../show/climax/ClimaxFx';
import { panOf, swellPadlock } from '../../show/climax/padlockBreak';
import type { CageShatterInfo, PadlockPicture } from '../../show/ShowCage';
import type { LeaderSpot } from '../../show/leaderRules';
import type { Point } from '../restore.types';
import { LANDING, SNIFFLE, TEAR_KEY } from './leader.data';
import { tearStart } from './leaderArcRules';

const LOUD = 0.95;
const SOFT = 0.8;
const TEAR_DEPTH_STEP = 1;

export class LeaderFx {
  private readonly _fx: ClimaxFx;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _depth: number,
  ) {
    this._fx = new ClimaxFx(_scene);
    if (!_scene.textures.exists(TEAR_KEY)) {
      bakeGraphics(_scene, TEAR_KEY, SNIFFLE.radius + 2, (g) => {
        g.fillStyle(SNIFFLE.colour, 1).fillCircle(0, 0, SNIFFLE.radius);
      });
    }
  }

  /** One frame of the particles. */
  update(delta: number): void {
    this._fx.update(delta);
  }

  /** True on a phone (fewer particles). */
  get lowPower(): boolean {
    return this._fx.lowPower;
  }

  /** The spark flies from `from` to `to`; `onHit` is called when it lands. */
  comet(from: Point, to: Point, big: boolean, onHit: () => void): void {
    this._fx.comet(from, to, big, onHit);
  }

  /** The padlock swells, shakes and cracks white; `onCrack` is called when it is ready to burst. */
  swell(pic: PadlockPicture, big: boolean, onCrack: () => void): void {
    swellPadlock(this._scene, this._fx, pic, big, onCrack);
  }

  /** The padlock bursts into shards and a ring of light, with a clang. */
  burst(pic: PadlockPicture, big: boolean): void {
    const speed = LOCK_BREAK.shardSpeed * (big ? 1.3 : 1);
    this._fx.shardsAt(pic.x, pic.y, big ? LOCK_BREAK.bigShards : LOCK_BREAK.shards, speed);
    this._fx.ringAt(pic.x, pic.y, big ? LOCK_BREAK.bigRingReach : LOCK_BREAK.ringReach);
    waterSound.impact('metal', panOf(pic.x), LOUD);
  }

  /** The cage breaks into pieces, with a shockwave. */
  shatter(info: CageShatterInfo): void {
    const cx = info.box.x;
    const cy = info.box.footY - info.box.height / 2;
    shatterCage(this._scene, this._fx.particles, info, this._fx.lowPower);
    this._fx.shardsAt(cx, cy, LOCK_BREAK.shards, SHATTER.speed, CLIMAX_ART.iron);
    this._fx.ringAt(cx, cy, SHATTER.ringReach);
    this._fx.glowAt(cx, cy, SHATTER.ringReach);
    waterSound.impact('metal', panOf(cx), 1);
  }

  /** The leader lands: a ring, a few shards and a thud. */
  landing(feet: Point): void {
    this._fx.ringAt(feet.x, feet.y, SHATTER.ringReach * LANDING.ringShare);
    this._fx.shardsAt(
      feet.x,
      feet.y - 20,
      LANDING.shards,
      LOCK_BREAK.shardSpeed * LANDING.shardSpeedShare,
    );
    waterSound.impact('skin', panOf(feet.x), SOFT);
  }

  /** One tear falls from the sad leader's eye and fades. */
  tear(spot: LeaderSpot): void {
    const at = tearStart(spot);
    const drop = addBaked(this._scene, TEAR_KEY)
      .setPosition(at.x, at.y)
      .setDepth(this._depth + TEAR_DEPTH_STEP);
    this._scene.tweens.add({
      targets: drop,
      y: at.y + SNIFFLE.fallPx,
      alpha: 0,
      duration: SNIFFLE.ms,
      ease: 'Quad.In',
      onComplete: () => drop.destroy(),
    });
  }

  destroy(): void {
    this._fx.destroy();
    if (this._scene.textures.exists(TEAR_KEY)) this._scene.textures.remove(TEAR_KEY);
  }
}
