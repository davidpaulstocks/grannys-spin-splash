/**
 * Shows a small Dry-ling's (or Sir Blowdry's) first player what to do: once one has been out for
 * a few seconds without taking any water, the painted hint hand comes and taps at it, beside it,
 * until it takes its first water, then goes away for good for that Dry-ling (hintRules.ts).
 */

import type Phaser from 'phaser';

import { handPicture } from '../../ui/GhostFinger';
import { EASE } from '../../utils/tween';
import { view } from '../../utils/view';
import type { DrylingHintTarget } from './drylingTypes';
import { drylingHandSpot, drylingHintDue } from './hintRules';

const HAND_SCALE = 1.35;
const HAND_DEPTH = 900;
/** One tap: how far the hand lifts between taps, px, and how long a lift or a press takes, ms. */
const TAP_LIFT_PX = 44;
const TAP_MS = 320;

interface Shown {
  readonly key: DrylingHintTarget['key'];
  readonly outer: Phaser.GameObjects.Container;
  readonly inner: Phaser.GameObjects.Container;
}

export class DrylingHint {
  private _shown: Shown | null = null;
  private readonly _given = new Set<DrylingHintTarget['key']>();

  constructor(private readonly _scene: Phaser.Scene) {}

  /** True while the hand is out. */
  get showing(): boolean {
    return this._shown !== null;
  }

  /** One frame: `targets` are the Dry-lings on stage. `allowed` is false when the show is not in an act. */
  update(targets: readonly DrylingHintTarget[], allowed: boolean): void {
    const shown = this._shown;
    if (shown) {
      const target = targets.find((t) => t.key === shown.key);
      if (!allowed || !target || target.touched) {
        this._given.add(shown.key);
        this.dismiss();
        return;
      }
      this._place(shown, target);
      return;
    }
    if (!allowed) return;
    const due = targets.find((t) => drylingHintDue(t.ageMs, t.touched, this._given.has(t.key)));
    if (due) this._show(due);
  }

  /** Takes the hand away (it may come again for a Dry-ling that has not yet taken water). */
  dismiss(): void {
    const shown = this._shown;
    if (!shown) return;
    this._shown = null;
    this._scene.tweens.killTweensOf(shown.inner);
    shown.outer.destroy();
  }

  private _show(target: DrylingHintTarget): void {
    const scene = this._scene;
    const inner = scene.add.container(0, 0, [handPicture(scene)]).setScale(HAND_SCALE);
    const outer = scene.add.container(0, 0, [inner]).setDepth(HAND_DEPTH);
    scene.tweens.add({
      targets: inner,
      y: TAP_LIFT_PX,
      duration: TAP_MS,
      yoyo: true,
      repeat: -1,
      ease: EASE.standardOut,
    });
    this._shown = { key: target.key, outer, inner };
    this._place(this._shown, target);
  }

  private _place(shown: Shown, target: DrylingHintTarget): void {
    const spot = drylingHandSpot(target, target.radius, view.right);
    shown.outer.setPosition(spot.x, spot.y);
  }
}
