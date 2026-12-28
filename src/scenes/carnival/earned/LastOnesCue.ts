/**
 * The LAST ONES cue, wordless: a pip at the top for each creature still to pop (gold, a spent one going
 * dark), a gold ring pulsing round each of them, and a drum roll that tightens as fewer are left. Baked
 * images only; the light mode keeps the pips and rings and drops the pulse.
 */

import type Phaser from 'phaser';

import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { BAKED_SCALE } from '../../../utils/bake';
import { view } from '../../../utils/view';
import { hudLean } from '../hud/hudLeanState';
import type { CarnivalTarget } from '../CarnivalTarget';
import { EARNED } from './earned.data';
import { bakeEarned, LAST_RING, LAST_RING_R, PIP_OFF, PIP_ON, PIP_R } from './earnedArt';
import { pipXs, rollGapMs } from './earnedRules';

export class LastOnesCue {
  private readonly _pips: Phaser.GameObjects.Image[] = [];
  private readonly _rings = new Map<CarnivalTarget, Phaser.GameObjects.Image>();
  private _most = 0;
  private _ms = 0;
  private _roll = 0;
  up = false;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _light: boolean,
  ) {
    bakeEarned(_scene);
  }

  /** One frame with `left` the creatures still to pop (empty hides the cue). */
  update(dtMs: number, left: readonly CarnivalTarget[]): void {
    if (left.length === 0) return this.hide();
    if (!this.up) this._most = left.length;
    this.up = true;
    this._most = Math.max(this._most, left.length);
    this._ms += dtMs;
    this._layPips(left.length);
    const pulse = this._light
      ? 1
      : 1 + 0.14 * Math.sin((this._ms / EARNED.ringPulseMs) * Math.PI * 2);
    for (const [t, img] of this._rings)
      if (!left.includes(t)) {
        img.destroy();
        this._rings.delete(t);
      }
    for (const t of left) {
      let img = this._rings.get(t);
      if (!img) {
        img = this._scene.add.image(t.x, t.y, LAST_RING).setDepth(EARNED.depth);
        this._rings.set(t, img);
      }
      const sc = ((t.size / 2) * EARNED.ringShare * BAKED_SCALE * pulse) / LAST_RING_R;
      img.setPosition(t.x, t.y).setScale(sc);
    }
    this._roll -= dtMs;
    if (this._roll <= 0) {
      this._roll = rollGapMs(left.length);
      audioOrchestra.guestNote('snare', null, EARNED.rollGain);
    }
  }

  private _layPips(left: number): void {
    const n = this._most;
    while (this._pips.length < n)
      this._pips.push(this._scene.add.image(0, 0, PIP_ON).setDepth(EARNED.depth));
    const y = view.top + EARNED.pipTop[view.portrait ? 'portrait' : 'landscape'];
    const xs = pipXs(n, view.centreX);
    const sc = (EARNED.pipPx * BAKED_SCALE) / (PIP_R * 2);
    this._pips.forEach((p, i) => {
      const on = i < left;
      const beat =
        on && !this._light && i === left - 1 ? 1 + 0.12 * Math.abs(Math.sin(this._ms / 160)) : 1;
      p.setTexture(on ? PIP_ON : PIP_OFF)
        .setPosition(xs[i] ?? view.centreX, y)
        .setScale(sc * beat)
        .setVisible(i < n && !hudLean());
    });
  }

  hide(): void {
    if (!this.up) return;
    this.up = false;
    this._most = 0;
    for (const p of this._pips) p.destroy();
    this._pips.length = 0;
    for (const img of this._rings.values()) img.destroy();
    this._rings.clear();
  }

  destroy(): void {
    this.hide();
  }
}
