/**
 * A soft bouncing hand that points at the objective (the empty chair, a pop-up in flight...) while a desktop player's mouse is off the
 * game (outside the canvas, or a first-ever launch that has not moved it for six seconds): icon
 * only, no words. It never takes a press. Rules: mouseCoachRules.ts.
 */

import Phaser from 'phaser';

import { handPicture } from '../../../ui/GhostFinger';
import { BAKED_SCALE } from '../../../utils/bake';
import type { ConcertKit } from '../concertKit.types';
import type { ObjectiveGuide } from './ObjectiveGuide';
import type { IdlePing } from './IdlePing';
import { mouseCoachShows } from './mouseCoachRules';
import { TEACH_DEPTH } from './teach.data';
import { pulseRing } from './teachArt';

/** The hand rests this far (px) down and right of its target and bobs onto it: at the bottom of each bob its fingertip is exactly on the target. */
const HAND_REST = { x: 70, y: 90 } as const;
const BOB_PERIOD_MS = 800;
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
    private readonly _objective: ObjectiveGuide,
    private readonly _ping: IdlePing,
    /** True while the autopilot is playing: its own hand is on screen instead. */
    private readonly _quiet: () => boolean = () => false,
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
    const target = this._objective.objective;
    const at = this._objective.point;
    const wanted =
      target !== null &&
      at !== null &&
      !this._objective.settled &&
      !this._quiet() &&
      (this._ping.handShown ||
        mouseCoachShows({
          touch: kit.input.isTouchAim(),
          outside: kit.input.mouseOutside(),
          aimedEver: this._aimedEver || kit.input.hasAimed(),
          sinceOpenMs: now - this._openedAt,
          firstEver: this._firstEver,
        }));
    if (wanted !== this._shown) {
      this._shown = wanted;
      kit.scene.tweens.killTweensOf([this._hand, this._ring]);
      kit.scene.tweens.add({
        targets: [this._hand, this._ring],
        alpha: { from: wanted ? 0 : 1, to: wanted ? 1 : 0 },
        duration: FADE_MS,
      });
    }
    if (!wanted || !target || !at) return;
    // 1 at rest (hand off to the side), 0 pressed (fingertip on the target's centre).
    const away = 1 - Math.abs(Math.sin((now / BOB_PERIOD_MS) * Math.PI));
    this._hand.setPosition(at.x + HAND_REST.x * away, at.y + HAND_REST.y * away);
    this._ring
      .setPosition(at.x, at.y)
      .setScale((BAKED_SCALE * (target.radius + 8)) / RING_DEFAULT_RADIUS);
  }
}
