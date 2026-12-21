/**
 * The collected bandleaders as small figures along the ground line (see `rowRules`): each one
 * picture that bobs on the beat, hops when asked, and rides off to the bus. A figure is made as
 * soon as its picture is in; until then its slot is simply empty.
 */

import Phaser from 'phaser';

import { bandleaderFor } from '../../../entities/bandleader/bandleader.data';
import { widthAtHeight } from '../../../utils/onDemandArt';
import { EASE } from '../../../utils/tween';
import { RESTORE_DEPTH } from '../restore.data';
import { MOTION } from './row.data';
import { bobLift, type RowPlan } from './rowRules';

interface Figure {
  readonly image: Phaser.GameObjects.Image;
  readonly baseScale: number;
  /** Tweened: hop height, ride progress offsets and fades. */
  readonly s: { hop: number; x: number; y: number; scale: number; alpha: number };
}

export class RosterFigures {
  private readonly _figures: (Figure | null)[];
  private _riding = false;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _ids: readonly string[],
    private readonly _plan: RowPlan,
  ) {
    this._figures = _ids.map(() => null);
  }

  /** How many figures are on stage now (a slot whose picture has not arrived is not counted). */
  get count(): number {
    return this._figures.filter((f) => f !== null).length;
  }

  /** The ground line they stand on. */
  footY(): number {
    return this._plan.slots[0]?.y ?? 0;
  }

  /** Every figure hops, a little after its neighbour; `done` is called when the last has landed. */
  cheer(done: () => void): void {
    const live = this._figures.filter((f): f is Figure => f !== null);
    live.forEach((f, i) => {
      this._scene.tweens.add({
        targets: f.s,
        hop: MOTION.hopPx,
        duration: MOTION.hopMs,
        delay: i * MOTION.hopStaggerMs,
        yoyo: true,
        ease: EASE.standardOut,
        onComplete: () => {
          if (i === live.length - 1) done();
        },
      });
    });
    if (live.length === 0) done();
  }

  /** The bus has parked: each figure hurries to `door`, shrinking and fading, nearest the bus last. */
  ride(door: { readonly x: number; readonly y: number }): void {
    if (this._riding) return;
    this._riding = true;
    this._figures.forEach((f, i) => {
      if (!f) return;
      this._scene.tweens.add({
        targets: f.s,
        x: door.x,
        y: door.y,
        scale: MOTION.rideScale,
        alpha: 0,
        duration: MOTION.rideMs,
        delay: i * MOTION.rideStaggerMs,
        ease: EASE.standardIn,
      });
    });
  }

  /** One frame: makes any figure whose picture has arrived, then bobs the row on the beat. */
  update(beatPhase: number, dancing: boolean): void {
    const gain = dancing ? MOTION.danceGain : 1;
    this._ids.forEach((id, i) => {
      const slot = this._plan.slots[i];
      if (!slot) return;
      const f = this._figures[i] ?? this._make(id, i);
      if (!f) return;
      const bob = bobLift(beatPhase + i * MOTION.stagger) * MOTION.bobShare * gain;
      const sway = dancing ? Math.sin(beatPhase * Math.PI * 2 + i) * 6 : 0;
      const towards = this._riding ? 1 : 0;
      f.image
        .setPosition(
          slot.x + (f.s.x - slot.x) * towards,
          slot.y - (bob + f.s.hop) * (1 - towards) + (f.s.y - slot.y) * towards,
        )
        .setAngle(sway)
        .setScale(f.baseScale * f.s.scale)
        .setAlpha(f.s.alpha)
        .setVisible(f.s.alpha > 0.01);
    });
  }

  destroy(): void {
    for (const f of this._figures) {
      if (!f) continue;
      this._scene.tweens.killTweensOf(f.s);
      f.image.destroy();
    }
    this._figures.fill(null);
  }

  private _make(id: string, index: number): Figure | null {
    const def = bandleaderFor(id);
    const slot = this._plan.slots[index];
    if (!def || !slot || !this._scene.textures.exists(def.spriteKey)) return null;
    const width = widthAtHeight(this._scene, def.spriteKey, this._plan.figureHeight);
    const image = this._scene.add
      .image(slot.x, slot.y, def.spriteKey)
      .setOrigin(0.5, 1)
      .setDisplaySize(width, this._plan.figureHeight)
      .setDepth(RESTORE_DEPTH.leader);
    const f: Figure = {
      image,
      baseScale: image.scaleX,
      s: { hop: 0, x: slot.x, y: slot.y, scale: 1, alpha: 1 },
    };
    this._figures[index] = f;
    return f;
  }
}
