/**
 * The idle-mouse aim ping: after the mouse has been still for a few seconds with a target waiting,
 * the aim jumps to the target for a moment (with a faint line from the blaster) and stays there,
 * which also restarts the stream on it. Rules: idlePingRules.ts. The hand is MouseCoach's (`handShown`).
 */

import Phaser from 'phaser';

import { addBaked, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import type { ConcertKit } from '../concertKit.types';
import { IDLE_PING, idlePingDue, pingAimHeld, pingHandShown } from './idlePingRules';
import type { ObjectiveGuide } from './ObjectiveGuide';
import { TEACH_DEPTH } from './teach.data';

const LINE_KEY = 'idle-ping-line';
const LINE_HALF = { width: 64, height: 6 } as const;
/** The line starts this far above the bottom of the view (the blaster's muzzle, roughly). */
const MUZZLE_LIFT_PX = 90;

export class IdlePing {
  private readonly _line: Phaser.GameObjects.Image;
  private _lastMoveAt: number;
  private _pingAt = -Infinity;
  private _holding = false;

  constructor(
    private readonly _kit: ConcertKit,
    private readonly _objective: ObjectiveGuide,
  ) {
    const scene = _kit.scene;
    this._lastMoveAt = scene.time.now;
    bakeGraphicsRect(scene, LINE_KEY, LINE_HALF.width, LINE_HALF.height, (g) => {
      g.fillStyle(COLOUR.cloud, 1).fillRoundedRect(
        -LINE_HALF.width,
        -LINE_HALF.height,
        LINE_HALF.width * 2,
        LINE_HALF.height * 2,
        LINE_HALF.height,
      );
    });
    this._line = addBaked(scene, LINE_KEY)
      .setDepth(TEACH_DEPTH - 2)
      .setAlpha(0);
    const moved = (p: Phaser.Input.Pointer): void => {
      if (p.wasTouch) return;
      this._lastMoveAt = scene.time.now;
      this._release();
    };
    scene.input.on('pointermove', moved);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      scene.input.off('pointermove', moved);
      this._line.destroy();
    });
  }

  /** True while the ping wants the hint hand shown sliding to the target. */
  get handShown(): boolean {
    return pingHandShown(this._kit.scene.time.now - this._pingAt);
  }

  /** One frame (scene clock `now`, ms); `busy` is true while an ad, pause or climax owns the stage. */
  update(now: number, busy: boolean): void {
    const at = this._objective.point;
    const waiting = this._objective.objective !== null && at !== null && !this._objective.settled;
    const since = now - this._pingAt;
    if (
      at &&
      idlePingDue({
        touch: this._kit.input.isTouchAim(),
        targetWaiting: waiting,
        idleMs: now - this._lastMoveAt,
        sincePingMs: since,
        busy,
      })
    ) {
      this._pingAt = now;
    }
    if (at && pingAimHeld(now - this._pingAt)) {
      this._holding = true;
      this._kit.input.setAimOverride(at, false);
      const from = { x: view.centreX, y: view.bottom - MUZZLE_LIFT_PX };
      const length = Math.hypot(at.x - from.x, at.y - from.y);
      this._line
        .setPosition((from.x + at.x) / 2, (from.y + at.y) / 2)
        .setRotation(Math.atan2(at.y - from.y, at.x - from.x))
        .setDisplaySize(length, IDLE_PING.lineWidth)
        .setAlpha(IDLE_PING.lineAlpha);
    } else {
      this._line.setAlpha(0);
      this._release();
    }
  }

  /** Lets go of the aim: the pointer then stays where the ping put it, so the stream keeps going there. */
  private _release(): void {
    if (!this._holding) return;
    this._holding = false;
    this._kit.input.setAimOverride(null, false);
  }
}
