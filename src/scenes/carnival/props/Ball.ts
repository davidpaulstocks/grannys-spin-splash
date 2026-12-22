/** The beach ball: it sits on the ground at the stage's edge until a stream knocks it up; it counts, silently, how long it is kept up. */

import Phaser from 'phaser';

import { saveManager } from '../../../systems/SaveManager';
import { propUsed } from '../../../systems/funnelBreakthrough';
import { BAKED_SCALE, bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { textStyle } from '../../../utils/typography';
import type { CarnivalFx } from '../CarnivalFx';
import type { Box } from '../hidden/hiddenRules';
import {
  BALL_KNOCK_PAY,
  BALL_RADIUS_PX,
  BALL_SHOW_FROM,
  BALL_START_FROM_LEFT_PX,
} from './props.data';
import {
  bestAfter,
  countShown,
  knock,
  newBall,
  segmentHitsCircle,
  stepBall,
  type BallBody,
} from './propRules';

const BALL_KEY = 'carn_ball';
const DEPTH_BALL = 22;
const WEDGES = [COLOUR.grannyPink, COLOUR.sunnyGold, COLOUR.waterBlue, COLOUR.mintGreen];
const SPIN_PER_PX = 0.012;
const KNOCK_REACH_PX = 10;

export interface BallHost {
  readonly scene: Phaser.Scene;
  readonly fx: CarnivalFx;
  readonly bounds: Box;
  pay(gold: number, x: number, y: number): void;
}

export class Ball {
  private readonly _body: BallBody;
  private readonly _img: Phaser.GameObjects.Image;
  private readonly _count: Phaser.GameObjects.Text;
  private _active = false;
  private _best: number;
  private _held = false;
  private _started = false;

  constructor(private readonly _h: BallHost) {
    const r = BALL_RADIUS_PX;
    bakeGraphics(_h.scene, BALL_KEY, r + 3, (g) => {
      g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, r + 2);
      WEDGES.forEach((c, i) => {
        const a0 = (i / WEDGES.length) * Math.PI * 2;
        const a1 = ((i + 1) / WEDGES.length) * Math.PI * 2;
        g.fillStyle(c, 1).slice(0, 0, r, a0, a1, false).fillPath();
      });
      g.fillStyle(0xffffff, 1).fillCircle(0, 0, r * 0.18);
      g.fillStyle(0xffffff, 0.35).fillCircle(-r * 0.35, -r * 0.4, r * 0.28);
    });
    const floor = this._floor();
    this._body = newBall(_h.bounds.left + BALL_START_FROM_LEFT_PX, floor);
    this._img = _h.scene.add
      .image(this._body.x, this._body.y, BALL_KEY)
      .setScale(BAKED_SCALE)
      .setDepth(DEPTH_BALL)
      .setVisible(false);
    this._count = _h.scene.add
      .text(0, 0, '', textStyle('displayM', '#F5F2E8', '#1F2138'))
      .setOrigin(0.5)
      .setDepth(DEPTH_BALL + 1)
      .setVisible(false);
    this._best = saveManager.load().ballBest ?? 0;
  }

  private _floor(): number {
    return this._h.bounds.bottom - BALL_RADIUS_PX;
  }

  /** Brings the ball on stage (the props wait for the first half-minute to pass). */
  show(): void {
    if (this._active) return;
    this._active = true;
    this._img.setVisible(!this._held);
  }

  /** A boss has the stage: the ball is put away (not drawn, not knockable) until it is gone. */
  setHeld(held: boolean): void {
    if (held === this._held) return;
    this._held = held;
    if (this._active) this._img.setVisible(!held);
    if (held) this._count.setVisible(false);
  }

  get best(): number {
    return this._best;
  }

  /** The ball's place and state, for tests and the debug hook. */
  info(): { x: number; y: number; up: boolean; knocks: number; best: number } {
    const b = this._body;
    return { x: b.x, y: b.y, up: b.up, knocks: b.knocks, best: this._best };
  }

  /** A bolt moved from (x0, y0) to (x1, y1): if it touches the ball, the ball is knocked. */
  bolt(
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    angle: number,
    size: number,
    now: number,
  ): void {
    if (!this._active || this._held) return;
    const b = this._body;
    if (!segmentHitsCircle(x0, y0, x1, y1, b.x, b.y, BALL_RADIUS_PX + KNOCK_REACH_PX)) return;
    if (knock(b, angle, size, now)) {
      if (!this._started) {
        this._started = true;
        propUsed('ball');
      }
      this._h.fx.splash(b.x, b.y, 6, 0.6, COLOUR.waterBlue);
      if (b.knocks >= BALL_SHOW_FROM) this._h.pay(BALL_KNOCK_PAY, b.x, b.y - BALL_RADIUS_PX);
    }
  }

  update(dtS: number): void {
    if (!this._active || this._held) return;
    const b = this._body;
    const px = b.x;
    const landed = stepBall(
      b,
      dtS,
      {
        left: this._h.bounds.left,
        right: this._h.bounds.right,
        floor: this._floor(),
        top: this._h.bounds.top,
      },
      BALL_RADIUS_PX,
    );
    this._img.setPosition(b.x, b.y).setRotation(this._img.rotation + (b.x - px) * SPIN_PER_PX);
    const show = b.up && countShown(b.knocks);
    this._count
      .setVisible(show)
      .setText(String(b.knocks))
      .setPosition(b.x, b.y - BALL_RADIUS_PX - 26);
    if (landed !== null && landed > 0) this._landed(landed);
  }

  private _landed(knocks: number): void {
    const best = bestAfter(this._best, knocks);
    if (best > this._best && knocks >= BALL_SHOW_FROM) {
      this._best = best;
      saveManager.save({ ...saveManager.load(), ballBest: best });
      this._h.fx.float(this._body.x, this._body.y - 70, `BEST ${best}!`, '#FFC93C', true);
    }
  }

  destroy(): void {
    this._img.destroy();
    this._count.destroy();
  }
}
