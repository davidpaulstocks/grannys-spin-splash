/** The heart row, top-right (the mirror of the coin counter): whole hearts, a bubble badge for the shield, a heart that flies to its slot, cracks as one is lost and beats at the last one. */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../../config';
import { BAKED_SCALE } from '../../../utils/bake';
import { view } from '../../../utils/view';
import { HEART_ART, bakeHeartArt } from './heartArt';

const DEPTH = 71;
const MARGIN = 22;
const SIZE_PX = { landscape: 40, portrait: 44 } as const;
const GAP_PX = 8;
const TOP_PX = 22;
const FLY_MS = 380;
const POP_MS = 220;
const BEAT_HZ = 1.35;
const BEAT = 0.15;
/** Texture size over the heart drawn in it (the heart is 54 of 68 across). */
const TEX_PX = 68;
const TEX_OVER_HEART = TEX_PX / 54;
const SLOTS = 4;

export class HeartHud {
  private readonly _slots: Phaser.GameObjects.Image[] = [];
  private readonly _badge: Phaser.GameObjects.Image;
  private _hearts: number;
  private _max: number;
  private _shield = false;
  private _pop = new Map<number, number>();
  private _t = 0;

  constructor(
    private readonly _scene: Phaser.Scene,
    hearts: number,
    max: number,
  ) {
    bakeHeartArt(_scene);
    this._hearts = hearts;
    this._max = max;
    for (let i = 0; i < SLOTS; i++)
      this._slots.push(
        _scene.add
          .image(0, 0, HEART_ART.full)
          .setDepth(DEPTH)
          .setVisible(i < max),
      );
    this._badge = _scene.add.image(0, 0, HEART_ART.badge).setDepth(DEPTH).setVisible(false);
    this._layout();
  }

  /** Slot `i`'s centre, px. Slots fill from the left; the row hugs the right edge. */
  slotPoint(i: number): { x: number; y: number } {
    const size = this._size();
    const x = view.right - MARGIN - size / 2 - (this._max - 1 - i) * (size + GAP_PX);
    return { x, y: view.top + TOP_PX + size / 2 };
  }

  /** The row's bottom edge, px (the wave pips hang under it). */
  get bottom(): number {
    return view.top + TOP_PX + this._size();
  }

  private _size(): number {
    return view.portrait ? SIZE_PX.portrait : SIZE_PX.landscape;
  }

  private _layout(): void {
    this._slots.forEach((s, i) => {
      s.setVisible(i < this._max);
      const p = this.slotPoint(i);
      s.setPosition(p.x, p.y);
    });
    this._paint();
  }

  private _slotScale(i: number): number {
    const pop = this._pop.get(i) ?? 0;
    const beat =
      this._hearts === 1 && i === 0 && !LOW_POWER
        ? BEAT * (0.5 + 0.5 * Math.sin(this._t * BEAT_HZ * Math.PI * 2))
        : 0;
    return BAKED_SCALE * this._unit() * (1 + pop * 0.35 + beat);
  }

  /** Scale (before the baked-density factor) that makes the heart drawn in the texture `size` px across. */
  private _unit(): number {
    return (this._size() * TEX_OVER_HEART) / TEX_PX;
  }

  private _paint(): void {
    this._slots.forEach((s, i) => {
      s.setTexture(i < this._hearts ? HEART_ART.full : HEART_ART.empty);
      s.setScale(this._slotScale(i));
    });
    const first = this.slotPoint(0);
    this._badge
      .setVisible(this._shield)
      .setPosition(first.x - this._size() / 2 - GAP_PX - 14, first.y)
      .setScale(BAKED_SCALE * 0.9);
  }

  /** Hearts, max and shield now (no animation). */
  set(hearts: number, max: number, shield: boolean): void {
    this._hearts = hearts;
    this._max = max;
    this._shield = shield;
    this._layout();
  }

  /** Slot `i` grows and settles (a heart came in). */
  pop(i: number): void {
    this._pop.set(i, 1);
  }

  /** A cracked heart flies from (x, y) to the slot that is lost, which then goes empty. */
  lose(hearts: number, fromX: number, fromY: number, onLanded?: () => void): void {
    const slot = Math.max(0, hearts);
    const to = this.slotPoint(slot);
    this._hearts = hearts;
    const flier = this._scene.add
      .image(fromX, fromY, HEART_ART.cracked)
      .setDepth(DEPTH + 1)
      .setScale(BAKED_SCALE * this._unit() * 2.2);
    this._paint();
    // The lost slot still shows its heart until the flier arrives.
    this._slots[slot]?.setTexture(HEART_ART.full);
    this._scene.tweens.add({
      targets: flier,
      x: to.x,
      y: to.y,
      scale: BAKED_SCALE * this._unit(),
      duration: FLY_MS,
      ease: 'Quad.easeIn',
      onComplete: () => {
        flier.destroy();
        this._slots[slot]?.setTexture(HEART_ART.empty);
        this.pop(slot);
        onLanded?.();
      },
    });
  }

  /** A heart flies from (x, y) into slot `slot - 1`'s place (a heart was won back). */
  gain(hearts: number, fromX: number, fromY: number): void {
    const slot = Math.max(0, hearts - 1);
    const to = this.slotPoint(slot);
    this._hearts = hearts - 1;
    this._paint();
    const flier = this._scene.add
      .image(fromX, fromY, HEART_ART.full)
      .setDepth(DEPTH + 1)
      .setScale(BAKED_SCALE * this._unit() * 2.4);
    this._scene.tweens.add({
      targets: flier,
      x: to.x,
      y: to.y,
      scale: BAKED_SCALE * this._unit(),
      duration: FLY_MS,
      ease: 'Quad.easeOut',
      onComplete: () => {
        flier.destroy();
        this._hearts = hearts;
        this._paint();
        this.pop(slot);
      },
    });
  }

  /** The row's centre of the slot now being refilled or a pickup's goal. */
  get lastSlot(): { x: number; y: number } {
    return this.slotPoint(Math.min(this._max, Math.max(1, this._hearts)) - 1);
  }

  /** Per frame, real seconds. */
  update(dt: number): void {
    this._t += dt;
    for (const [i, v] of this._pop) {
      const next = v - dt * (1000 / POP_MS);
      if (next <= 0) this._pop.delete(i);
      else this._pop.set(i, next);
    }
    this._slots.forEach((s, i) => s.setScale(this._slotScale(i)));
  }

  destroy(): void {
    for (const s of this._slots) s.destroy();
    this._badge.destroy();
  }
}
