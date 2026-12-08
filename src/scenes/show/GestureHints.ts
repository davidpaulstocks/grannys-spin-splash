/**
 * Teaches the three gestures with the painted hint hand. The first time a gesture is on stage in
 * a player's first three shows (while fewer than three places are restored) and until the player
 * has performed it once, the hand shows it on one such musician: resting still on a held one,
 * sliding side to side across a swept one. Tapping is taught by TapHint, which watches the
 * player's own taps instead.
 * The hand teaches, it does not nag: it shows only while `due` says so (no instrument's speed has
 * risen for a moment, or a newcomer's first seconds) and goes the moment the player makes progress
 * or does what it shows. One hand at a time, a gesture after a gesture; a hand that has had its
 * turn gives the next gesture its go, and comes back round if the player is still stuck.
 */

import type Phaser from 'phaser';

import type { Spinner } from '../../entities/spinner/Spinner';
import { handPicture } from '../../ui/GhostFinger';
import { EASE } from '../../utils/tween';
import { GESTURES, type Gesture } from './gestures';

/** The gestures this hand teaches: tapping has its own teacher (TapHint). */
const TAUGHT: readonly Gesture[] = GESTURES.filter((g) => g !== 'tap');

/** The hand's scale and depth, and how long one gesture is shown before the next gets its turn, ms. */
const HAND_SCALE = 1.35;
const HAND_DEPTH = 900;
const SHOW_MS = 9000;
/** After a hand is taken away, nothing is shown for this long, ms. */
const BETWEEN_MS = 600;
/** Hint hands lift above the target by this much, as the ghost finger's do. */
const LIFT_PX = 30;
/** A sweep hand travels this many radii each way, one way in this many ms. */
const SWEEP = { radii: 1.3, ms: 650 } as const;
const HOLD_BREATH = { scale: 1.08, ms: 700 } as const;
/** Places restored before which a player is still being taught. */
export const TEACH_UNTIL_RESTORED = 3;
/** A target that has slid this far from where the hand was put is not the one it was shown on. */
const MOVED_PX = 6;

export interface GestureHintsDeps {
  readonly scene: Phaser.Scene;
  readonly spinners: () => readonly Spinner[];
  readonly gestureOf: (spinner: Spinner) => Gesture;
  readonly isDone: (gesture: Gesture) => boolean;
  /** False once the player is past their first shows. */
  readonly enabled: boolean;
  /** Whether a hand is due now: the player is stuck, or a newcomer has not yet started (hintRules.ts). */
  readonly due: () => boolean;
}

interface Shown {
  readonly gesture: Gesture;
  readonly target: Spinner;
  readonly x: number;
  readonly y: number;
  readonly until: number;
  readonly stop: () => void;
}

export class GestureHints {
  private _shown: Shown | null = null;
  private _nextAt = 0;
  private _turn = 0;

  constructor(private readonly _d: GestureHintsDeps) {}

  /** One frame of play at scene time `time`. */
  update(time: number): void {
    if (!this._d.enabled) return;
    const shown = this._shown;
    if (shown) {
      const gone = !shown.target.active || !this._d.spinners().includes(shown.target);
      const moved = Math.hypot(shown.target.x - shown.x, shown.target.y - shown.y) > MOVED_PX;
      if (this._d.isDone(shown.gesture) || gone || moved || time > shown.until || !this._d.due()) {
        this.dismiss(time);
      }
      return;
    }
    if (time < this._nextAt || !this._d.due()) return;
    const band = this._d.spinners();
    for (let i = 0; i < TAUGHT.length; i++) {
      const gesture = TAUGHT[(this._turn + i) % TAUGHT.length] as Gesture;
      if (this._d.isDone(gesture)) continue;
      const target = band.find((s) => !s.silenced && this._d.gestureOf(s) === gesture);
      if (!target) continue;
      this._turn = (this._turn + i + 1) % TAUGHT.length;
      this._show(gesture, target, time);
      return;
    }
  }

  /** Takes the hand away. */
  dismiss(time = 0): void {
    this._shown?.stop();
    this._shown = null;
    this._nextAt = time + BETWEEN_MS;
  }

  private _show(gesture: Gesture, target: Spinner, time: number): void {
    const { x, y } = target;
    const r = target.def.r * target.scaleX;
    const scene = this._d.scene;
    const hand = scene.add
      .container(x, y - LIFT_PX, [handPicture(scene)])
      .setScale(HAND_SCALE)
      .setDepth(HAND_DEPTH);
    scene.tweens.add(
      gesture === 'sweep'
        ? {
            targets: hand,
            x: { from: x - r * SWEEP.radii, to: x + r * SWEEP.radii },
            duration: SWEEP.ms,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
          }
        : {
            targets: hand,
            scale: HAND_SCALE * HOLD_BREATH.scale,
            duration: HOLD_BREATH.ms,
            yoyo: true,
            repeat: -1,
            ease: EASE.standardOut,
          },
    );
    const stop = (): void => {
      scene.tweens.killTweensOf(hand);
      hand.destroy();
    };
    this._shown = { gesture, target, x, y, until: time + SHOW_MS, stop };
  }
}
