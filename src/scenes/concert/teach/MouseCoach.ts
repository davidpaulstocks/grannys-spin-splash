/**
 * A soft bouncing hand that points at the empty chair while a desktop player's mouse is off the
 * game (outside the canvas, or a first-ever launch that has not moved it for six seconds): icon
 * only, no words. It never takes a press. Rules: mouseCoachRules.ts.
 */

import Phaser from 'phaser';

import { handPicture } from '../../../ui/GhostFinger';
import { BAKED_SCALE } from '../../../utils/bake';
import type { ConcertKit } from '../concertKit.types';
import { mouseCoachShows } from './mouseCoachRules';
import { TEACH_DEPTH } from './teach.data';
import { pulseRing } from './teachArt';

/** The hand rests this far (px) down and right of its target and bobs toward it. */
const HAND_REST = { x: 70, y: 90 } as const;
const BOB_PERIOD_MS = 800;
const BOB_PX = 22;
const HAND_SCALE = 1.1;
const FADE_MS = 200;
const RING_DEFAULT_RADIUS = 46;

export class MouseCoach {
  private readonly _hand: Phaser.GameObjects.Container;
  private readonly _ring: Phaser.GameObjects.Image;
  private readonly _openedAt: number;
  private _aimedEver = false;
  private _shown = false;

  constructor(
    private readonly _kit: ConcertKit,
    private readonly _firstEver: boolean,
  ) {
    const scene = _kit.scene;
    this._openedAt = scene.time.now;
    this._hand = scene.add
      .container(0, 0, [handPicture(scene)])
      .setDepth(TEACH_DEPTH)
      .setScale(HAND_SCALE)
      .setAlpha(0);
    this._ring = pulseRing(scene, false)
      .setDepth(TEACH_DEPTH - 1)
      .setAlpha(0);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this._hand.destroy();
      this._ring.destroy();
    });
  }

  /** One frame (scene clock `now`, ms). */
  update(now: number): void {
    const kit = this._kit;
    if (kit.input.hasAimed()) this._aimedEver = true;
    const target = kit.ghost.spot ?? this._wallCentre();
    const wanted =
      target !== null &&
      mouseCoachShows({
        touch: kit.input.isTouchAim(),
        outside: kit.input.mouseOutside(),
        aimedEver: this._aimedEver || kit.input.hasAimed(),
        sinceOpenMs: now - this._openedAt,
        firstEver: this._firstEver,
      });
    if (wanted !== this._shown) {
      this._shown = wanted;
      kit.scene.tweens.killTweensOf([this._hand, this._ring]);
      kit.scene.tweens.add({
        targets: [this._hand, this._ring],
        alpha: { from: wanted ? 0 : 1, to: wanted ? 1 : 0 },
        duration: FADE_MS,
      });
    }
    if (!wanted || !target) return;
    const bob = Math.abs(Math.sin((now / BOB_PERIOD_MS) * Math.PI)) * BOB_PX;
    this._hand.setPosition(target.x + HAND_REST.x - bob, target.y + HAND_REST.y - bob);
    const radius = 'radius' in target ? target.radius : RING_DEFAULT_RADIUS;
    this._ring
      .setPosition(target.x, target.y)
      .setScale((BAKED_SCALE * (radius + 8)) / RING_DEFAULT_RADIUS);
  }

  /** Where to point when no chair is out: the middle of the seated band. */
  private _wallCentre(): { x: number; y: number } | null {
    const seats = this._kit.wall.spinners;
    if (seats.length === 0) return null;
    const sum = seats.reduce((a, s) => ({ x: a.x + s.x, y: a.y + s.y }), { x: 0, y: 0 });
    return { x: sum.x / seats.length, y: sum.y / seats.length };
  }
}
