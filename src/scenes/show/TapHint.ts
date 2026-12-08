/**
 * Teaches tapping with the painted hint hand. A struck instrument fills mostly by taps, so a
 * player who only drags a finger or a mouse around never gets it going and never learns why. Once
 * the aim has rested on or near one for 2.5 seconds without a tap (tapTeaching.ts), the hand
 * appears over it and taps it in time, in a big motion, each tap sending out the impact strokes.
 * It keeps on until the player taps. A mouse sees the same motion (a click reads the same way).
 */

import type Phaser from 'phaser';

import type { Spinner } from '../../entities/spinner/Spinner';
import { SpinnerState } from '../../entities/spinner/spinner.types';
import { handPicture } from '../../ui/GhostFinger';
import { EASE } from '../../utils/tween';
import type { StrikeFx } from './StrikeFx';
import type { TapTeaching } from './tapTeaching';

const HAND_SCALE = 1.5;
const HAND_DEPTH = 900;
/** How high the hand lifts above the instrument between taps, and how far it comes down onto it. */
const LIFT_PX = 96;
const PRESS_PX = 18;
/** One tap: down, held, up (ms); and the hand's squash as it lands. */
const TAP = { downMs: 190, holdMs: 90, upMs: 260, pressScale: 0.82 } as const;
/** A target that has slid this far from where the hand was put is not the one it was shown on. */
const MOVED_PX = 6;

export interface TapHintDeps {
  readonly scene: Phaser.Scene;
  readonly teaching: TapTeaching;
  readonly fx: StrikeFx;
  /** The struck instrument the hand is at (within `margin` px of its disc), or null. */
  readonly nearestTap: (hand: { x: number; y: number }, margin: number) => Spinner | null;
  readonly spinners: () => readonly Spinner[];
}

interface Shown {
  readonly target: Spinner;
  readonly x: number;
  readonly y: number;
  readonly hand: Phaser.GameObjects.Container;
}

export class TapHint {
  private _shown: Shown | null = null;

  constructor(private readonly _d: TapHintDeps) {}

  /** True while the hand is out. */
  get showing(): boolean {
    return this._shown !== null;
  }

  /** One frame of an act at `delta` ms: counts the time the aim rests on a struck instrument, and shows or takes away the hand. */
  update(delta: number, hand: { x: number; y: number } | null, margin: number): void {
    const d = this._d;
    const found = hand ? d.nearestTap(hand, margin) : null;
    // Nothing to teach on an instrument already at full speed.
    const near = found && found.playingState !== SpinnerState.FULL ? found : null;
    d.teaching.watch(near !== null, delta);
    const shown = this._shown;
    if (shown) {
      const gone = !shown.target.active || !d.spinners().includes(shown.target);
      const moved = Math.hypot(shown.target.x - shown.x, shown.target.y - shown.y) > MOVED_PX;
      if (!near) {
        d.teaching.leave();
        this.dismiss();
      } else if (!d.teaching.due() || gone || moved) this.dismiss();
      else if (near && near !== shown.target && hand && d.nearestTap(hand, 0) === near) {
        this.dismiss();
        this._show(near);
      }
      return;
    }
    if (d.teaching.due() && near) this._show(near);
  }

  /** Takes the hand away. */
  dismiss(): void {
    const shown = this._shown;
    if (!shown) return;
    this._shown = null;
    this._d.scene.tweens.killTweensOf(shown.hand);
    shown.hand.destroy();
  }

  private _show(target: Spinner): void {
    const { scene, fx } = this._d;
    const { x, y } = target;
    const r = target.def.r * target.scaleX;
    const hand = scene.add
      .container(x, y - LIFT_PX, [handPicture(scene)])
      .setScale(HAND_SCALE)
      .setDepth(HAND_DEPTH);
    this._shown = { target, x, y, hand };
    const tap = (): void => {
      if (this._shown?.hand !== hand) return;
      scene.tweens.add({
        targets: hand,
        y: y - PRESS_PX,
        scale: HAND_SCALE * TAP.pressScale,
        duration: TAP.downMs,
        ease: EASE.standardIn,
        onComplete: () => {
          if (this._shown?.hand !== hand) return;
          fx.marks(x, y, r);
          scene.tweens.add({
            targets: hand,
            y: y - LIFT_PX,
            scale: HAND_SCALE,
            duration: TAP.upMs,
            delay: TAP.holdMs,
            ease: EASE.standardOut,
            onComplete: tap,
          });
        },
      });
    };
    tap();
  }
}
