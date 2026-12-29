/**
 * The heart row, top-right (`hud/hudLayout.ts`): whole hearts, a heart that flies to its slot, cracks as
 * one is lost and beats at the last one. Exactly the lives that can be held show: three slots, and a
 * fourth (gentle mode's) only while it holds a heart, never as an empty slot (`heartSlots`).
 */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../../config';
import { BAKED_SCALE } from '../../../utils/bake';
import { view } from '../../../utils/view';
import { BREAK, LOW } from './damageFeel.data';
import { heartbeat, rowShake } from './damageFeelRules';
import { bakeFeelArt } from './feelArt';
import { HeartBreak } from './HeartBreak';
import { HEART_ART, bakeHeartArt } from './heartArt';
import { minusOne } from '../hitlayer/MinusOne';
import { heartPoint, heartRow, heartSlots } from '../hud/hudLayout';

const DEPTH = 71;
const FLY_MS = 380;
const POP_MS = 220;
const BEAT = 0.15;
/** Texture size over the heart drawn in it (the heart is 54 of 68 across). */
const TEX_PX = 68;
const TEX_OVER_HEART = TEX_PX / 54;
const SLOTS = 4;

export class HeartHud {
  private readonly _slots: Phaser.GameObjects.Image[] = [];
  private _hearts: number;
  private _max: number;
  /** A heart on its way in (its slot is shown while it flies), 0 when none. */
  private _incoming = 0;
  private _pop = new Map<number, number>();
  private _t = 0;
  /** Ms since a heart broke (the row shudders), and the halves, crumbs and glow of breaking and mending. */
  private _brokeMs = Infinity;
  private readonly _breaks: HeartBreak;

  constructor(
    private readonly _scene: Phaser.Scene,
    hearts: number,
    max: number,
  ) {
    bakeHeartArt(_scene);
    bakeFeelArt(_scene);
    this._breaks = new HeartBreak(_scene);
    this._hearts = hearts;
    this._max = max;
    for (let i = 0; i < SLOTS; i++)
      this._slots.push(
        _scene.add
          .image(0, 0, HEART_ART.full)
          .setDepth(DEPTH)
          .setVisible(i < max),
      );
    this._layout();
  }

  /** Slots shown now: three, and a fourth only while it holds (or is about to hold) a heart. */
  private _shown(): number {
    return heartSlots(Math.max(this._hearts, this._incoming), this._max);
  }

  /** Slot `i`'s centre, px. Slots fill from the left; the row hugs the right edge. */
  slotPoint(i: number): { x: number; y: number } {
    return heartPoint(view, i, this._shown());
  }

  /** The row's bottom edge, px (the wave pips hang under it). */
  get bottom(): number {
    const r = heartRow(view);
    return r.top + r.size;
  }

  private _size(): number {
    return heartRow(view).size;
  }

  private _layout(): void {
    const shown = this._shown();
    this._slots.forEach((s, i) => {
      s.setVisible(i < shown);
      const p = this.slotPoint(i);
      s.setPosition(p.x, p.y);
    });
    this._paint();
  }

  private _slotScale(i: number): number {
    const pop = this._pop.get(i) ?? 0;
    // The last heart beats with the slow heartbeat at the screen's edge.
    const beat =
      this._hearts === 1 && i === 0 && !LOW_POWER
        ? BEAT * heartbeat((this._t * 1000) / LOW.periodMs)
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
  }

  /** Hearts and max now (no animation). */
  set(hearts: number, max: number): void {
    this._hearts = hearts;
    this._max = max;
    this._layout();
  }

  /** Slot `i` grows and settles (a heart came in). */
  pop(i: number): void {
    this._pop.set(i, 1);
  }

  /**
   * A heart is lost: it breaks in two in its slot (which goes empty at once), the row shudders, the
   * hearts still held bounce in turn, and a big heart breaks at (x, y), where the hit landed.
   */
  lose(hearts: number, fromX: number, fromY: number, onLanded?: () => void): void {
    const slot = Math.max(0, hearts);
    // Where the heart was, before a fourth slot it leaves goes (the row then settles to three).
    const was = this.slotPoint(slot);
    minusOne(this._scene, was);
    this._hearts = hearts;
    this._layout();
    const at = { x: fromX, y: Math.min(fromY, view.bottom - BREAK.bigLiftPx) };
    this._breaks.shatter(was, this._unit(), at);
    this._brokeMs = 0;
    this.pop(slot);
    for (let i = 0; i < hearts; i++)
      this._scene.time.delayedCall(BREAK.bounceFirstMs + i * BREAK.bounceGapMs, () => this.pop(i));
    onLanded?.();
  }

  /** A heart flies from (x, y) into slot `slot - 1`'s place (a heart was won back). */
  gain(hearts: number, fromX: number, fromY: number): void {
    const slot = Math.max(0, hearts - 1);
    this._incoming = hearts;
    this._hearts = hearts - 1;
    this._layout();
    const to = this.slotPoint(slot);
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
        this._incoming = 0;
        this._hearts = hearts;
        this._layout();
        this.pop(slot);
        this._breaks.mend(to, this._unit());
      },
    });
  }

  /** The row's centre of the slot now being refilled or a pickup's goal. */
  get lastSlot(): { x: number; y: number } {
    return this.slotPoint(Math.min(this._shown(), Math.max(1, this._hearts)) - 1);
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
    this._breaks.update(dt);
    if (this._brokeMs === Infinity) return;
    this._brokeMs += dt * 1000;
    const dx = rowShake(this._brokeMs);
    if (this._brokeMs >= BREAK.rowShakeMs) this._brokeMs = Infinity;
    this._slots.forEach((s, i) => s.setX(this.slotPoint(i).x + dx));
  }

  destroy(): void {
    for (const s of this._slots) s.destroy();
  }
}
