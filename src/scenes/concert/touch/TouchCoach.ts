/**
 * The phone's coach (owner, 2026-12-19: "I did not see any coach marks or training or a
 * semi-transparent joystick or any indication that I had to grab and drag the gun"). Icon only:
 * a faint grab ring with four arrows sits round the gun for the whole session; until the player
 * has dragged and fired, a painted hand drags the gun toward the nearest instrument and back with
 * the crosshair and the water moving in step, then presses FIRE. A touch stops it; after eight
 * seconds idle it comes back once more.
 */

import Phaser from 'phaser';

import { handPicture } from '../../../ui/GhostFinger';
import { addBaked, BAKED_SCALE, bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import type { ConcertKit } from '../concertKit.types';
import { RING_GROW, RING_MS } from '../teach/teach.data';
import { pulseRing } from '../teach/teachArt';
import { coachFrame, coachShows, COACH_ROUND_MS } from './coachRules';
import {
  COACH_BEATS,
  COACH_DEPTH,
  COACH_HAND_SCALE,
  GRAB_GAIN,
  GRAB_RING,
  START_Y_SHARE,
} from './touch.data';
import type { Pt } from './touchRules';

const RING_KEY = 'concert-grab-ring';

/** What the coach asks of the controls this frame. */
export interface CoachOut {
  /** The crosshair the demo steers (null: leave the aim alone). */
  readonly aim: Pt | null;
  /** The jet runs. */
  readonly jet: boolean;
}

export class TouchCoach {
  private readonly _ring: Phaser.GameObjects.Image;
  private readonly _hand: Phaser.GameObjects.Container;
  private readonly _openedAt: number;
  private _guideTarget: Pt | null = null;
  private _guideWanted: boolean | null = null;
  private _lastTouchAt: number | null = null;
  private _interrupts = 0;
  private _showing = false;
  private _showStart = 0;
  private _wasPressing = false;

  constructor(
    private readonly _kit: ConcertKit,
    private readonly _grip: () => Pt,
    private readonly _fireAt: () => Pt | null,
    private readonly _thumb = false,
  ) {
    const scene = _kit.scene;
    this._openedAt = scene.time.now;
    const r = GRAB_RING.radius;
    const pad = GRAB_RING.arrow + GRAB_RING.stroke + 14;
    bakeGraphics(scene, RING_KEY, r + pad, (g) => {
      g.lineStyle(GRAB_RING.stroke, COLOUR.cloud, 1).strokeCircle(0, 0, r);
      g.lineStyle(2, COLOUR.ink, 0.8).strokeCircle(0, 0, r + GRAB_RING.stroke / 2 + 1);
      const a = GRAB_RING.arrow;
      g.fillStyle(COLOUR.cloud, 1).lineStyle(2, COLOUR.ink, 0.9);
      for (const [dx, dy] of [
        [0, -1],
        [1, 0],
        [0, 1],
        [-1, 0],
      ] as const) {
        const cx = dx * (r + a + 2);
        const cy = dy * (r + a + 2);
        const pts = [
          { x: cx + dx * a, y: cy + dy * a },
          { x: cx - dy * a * 0.9 - dx * a * 0.2, y: cy + dx * a * 0.9 - dy * a * 0.2 },
          { x: cx + dy * a * 0.9 - dx * a * 0.2, y: cy - dx * a * 0.9 - dy * a * 0.2 },
        ];
        g.fillPoints(pts, true).strokePoints(pts, true);
      }
    });
    this._ring = addBaked(scene, RING_KEY)
      .setDepth(COACH_DEPTH - 2)
      .setAlpha(0)
      .setVisible(false);
    this._hand = scene.add
      .container(0, 0, [handPicture(scene)])
      .setDepth(COACH_DEPTH)
      .setScale(COACH_HAND_SCALE)
      .setVisible(false);
  }

  /** True while the demo is on screen. */
  get showing(): boolean {
    return this._showing;
  }

  /**
   * The chair guide's say (teach/ChairGuide): while it has a chair, the demo drags toward the chair
   * (not the nearest instrument), shows only when the guide wants it, and never runs the jet, so the
   * demonstration cannot buy the chair for the player. A null target hands the coach back its own rules.
   */
  guide(target: Pt | null, wanted: boolean): void {
    this._guideTarget = target;
    this._guideWanted = target ? wanted : null;
  }

  /** A real touch landed: a showing coach is interrupted (counted), and the idle clock restarts. */
  touched(time: number): void {
    if (this._showing) this._interrupts += 1;
    this._lastTouchAt = time;
    this._stop();
  }

  /** One frame. `on`: touch controls are on screen; returns what the demo asks of the aim and the jet. */
  update(time: number, on: boolean, grabUsed: boolean, firePressed: boolean): CoachOut {
    const grip = this._grip();
    const sessionLearned = grabUsed && firePressed;
    this._ring.setVisible(on && !this._thumb).setPosition(grip.x, grip.y);
    const shows =
      on &&
      (this._guideWanted ??
        // One thumb: the tutorial (ThumbTutorial) owns the opening; this hand only serves the chair guide.
        (!this._thumb &&
          coachShows({
            now: time,
            openedAt: this._openedAt,
            lastTouchAt: this._lastTouchAt,
            interrupts: this._interrupts,
            grabUsed,
            firePressed,
          })));
    if (!shows) {
      if (this._showing) this._stop();
      const base = sessionLearned ? GRAB_RING.alpha * 0.6 : GRAB_RING.alpha;
      this._ring.setAlpha(base).setScale(BAKED_SCALE);
      return { aim: null, jet: false };
    }
    if (!this._showing) {
      this._showing = true;
      this._showStart = time;
      this._hand.setVisible(true);
    }
    // Once the gun has been dragged only the FIRE press is shown.
    const elapsed = time - this._showStart;
    const fireOnlyAt = COACH_ROUND_MS - COACH_BEATS.toFire - COACH_BEATS.press;
    const ms =
      !this._thumb && grabUsed && this._guideTarget === null
        ? fireOnlyAt + (elapsed % (COACH_BEATS.toFire + COACH_BEATS.press))
        : elapsed;
    const f = coachFrame(ms, this._thumb);
    const pulse = 1 + 0.08 * Math.sin((elapsed / GRAB_RING.pulseMs) * Math.PI * 2);
    this._ring
      .setAlpha(grabUsed ? GRAB_RING.alpha : GRAB_RING.brightAlpha)
      .setScale(BAKED_SCALE * pulse);
    const start: Pt = this._start();
    const target = this._guideTarget ?? this._target(start);
    const cursor: Pt = {
      x: start.x + (target.x - start.x) * f.drag,
      y: start.y + (target.y - start.y) * f.drag,
    };
    const fire = this._fireAt();
    let hand: Pt;
    if (f.toFire > 0 && fire) {
      hand = { x: grip.x + (fire.x - grip.x) * f.toFire, y: grip.y + (fire.y - grip.y) * f.toFire };
    } else {
      // The finger moves less than the crosshair: the gain the real drag has.
      hand = {
        x: grip.x + (cursor.x - start.x) / GRAB_GAIN,
        y: grip.y + (cursor.y - start.y) / GRAB_GAIN,
      };
    }
    this._hand.setPosition(hand.x, hand.y).setScale(COACH_HAND_SCALE * (f.pressing ? 0.88 : 1));
    if (f.pressing && !this._wasPressing && fire) this._press(fire);
    this._wasPressing = f.pressing;
    const guided = this._guideTarget !== null;
    const steer = (guided || !grabUsed) && f.drag > 0 ? cursor : null;
    return { aim: steer, jet: f.jet && !guided };
  }

  private _start(): Pt {
    const spinners = this._kit.wall.spinners;
    let top = Infinity;
    let bottom = -Infinity;
    for (const s of spinners) {
      top = Math.min(top, s.y);
      bottom = Math.max(bottom, s.y);
    }
    const y = spinners.length ? top + (bottom - top) * (1 - START_Y_SHARE * 0.4) : view.centreY;
    return { x: view.centreX, y };
  }

  /** The instrument nearest the start point, at least a little way off it so the drag is seen. */
  private _target(start: Pt): Pt {
    let best: Pt = { x: start.x, y: start.y - 120 };
    let bestD = Infinity;
    for (const s of this._kit.wall.spinners) {
      const d = Math.hypot(s.x - start.x, s.y - start.y);
      if (d > 60 && d < bestD) {
        bestD = d;
        best = { x: s.x, y: s.y };
      }
    }
    return best;
  }

  private _press(at: Pt): void {
    const scene = this._kit.scene;
    const ring = pulseRing(scene, false)
      .setPosition(at.x, at.y)
      .setDepth(COACH_DEPTH - 1);
    scene.tweens.add({
      targets: ring,
      scale: BAKED_SCALE * RING_GROW,
      alpha: 0,
      duration: RING_MS,
      onComplete: () => ring.destroy(),
    });
  }

  private _stop(): void {
    this._showing = false;
    this._wasPressing = false;
    this._hand.setVisible(false);
  }

  destroy(): void {
    this._ring.destroy();
    this._hand.destroy();
  }
}
