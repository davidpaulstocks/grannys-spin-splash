/**
 * The one big padlock (the owner, 2026-12-23: "This padlock looks super cheap. You probably want to paint
 * a better one"), now the painted premium padlock (docs/PADLOCK_ART.md). The padlock on the cage is the
 * Dull picture; the Gold picture lies exactly over it, cropped from the bottom to how far the fight has
 * come, with a bright line riding its top; each milestone sets a gem in its socket (`LockGems`); a spark
 * landing or a milestone swells the whole padlock a little. At the end it stands Open for a beat and then
 * bursts into its six pieces (`PadlockBreak`). Should the painted set not be loaded, a gold tint of the
 * cage's own padlock picture rises instead. Pictures only, no per-frame Graphics.
 */

import Phaser from 'phaser';

import { COLOUR } from '../../../utils/colour';
import { PADLOCK, SLOTS } from './goal.data';
import { riseTo } from './goalRules';
import { LockGems } from './LockGems';
import { PadlockBreak } from './PadlockBreak';
import { PADLOCK_ART, padlockReady } from './padlockPictures';
import { edgeRows, gemsSet, goldRows, type LockPose, type PadlockBeat } from './padlockRules';

type Img = Phaser.GameObjects.Image;

/** Above the padlock: the gold (or Open, in its place), the bright line, the gems. */
const LAYER = { gold: 0.1, edge: 0.15, gems: 0.2 } as const;

/** The padlock's picture when `at` is one (the arc hands it over for its drawn lock), else null. */
export function asImage(at: { x: number; y: number }): Img | null {
  return 'setCrop' in at ? (at as Img) : null;
}

export class LockFill {
  private readonly _gold: Img;
  /** The light riding the top of the gold: one picture per band of `PADLOCK.edge`. */
  private readonly _edges: Img[];
  private readonly _open: Img;
  private readonly _gems: LockGems;
  private readonly _break: PadlockBreak;
  private _shown = 0;
  private _pulse = 0;
  /** What the gold picture wears: the painted Gold, or a tint of the cage's padlock. */
  private _wearing = '';
  private _beat: PadlockBeat = 'shut';
  /** The painted padlock as last drawn, and its gems set (where the burst starts from). */
  private _pose: LockPose | null = null;
  private _set = 0;

  constructor(private readonly _scene: Phaser.Scene) {
    this._gold = _scene.add.image(0, 0, '__DEFAULT').setVisible(false);
    this._edges = PADLOCK.edge.map(() =>
      _scene.add.image(0, 0, '__DEFAULT').setVisible(false).setBlendMode(Phaser.BlendModes.ADD),
    );
    this._open = _scene.add.image(0, 0, '__DEFAULT').setVisible(false);
    this._gems = new LockGems(_scene);
    this._break = new PadlockBreak(_scene);
  }

  /** A spark has landed: swell. */
  bump(strength = 1): void {
    this._pulse = Math.max(this._pulse, strength);
  }

  /**
   * One frame. `lock` is the cage's padlock picture (null: hide), `target` 0..1 the whole fight's fill,
   * `done` the milestones passed, `beat` where the last padlock stands (it springs open, then bursts).
   */
  update(
    dtMs: number,
    lock: Img | null,
    target: number,
    done: number,
    beat: PadlockBeat = 'shut',
  ): void {
    const was = this._beat;
    this._beat = beat;
    if (beat === 'burst' && was !== 'burst' && this._pose) this._break.play(this._pose, this._set);
    if (beat === 'open' && was === 'shut') this.bump(PADLOCK.openJolt);
    if (!lock || !lock.visible) return this.hide();
    this._shown = riseTo(this._shown, target, SLOTS.riseRate, dtMs);
    this._pulse = Math.max(0, this._pulse - dtMs / SLOTS.pulseMs);
    const swell = 1 + SLOTS.pulse * this._pulse;
    if (lock.texture.key !== PADLOCK_ART.dull || !padlockReady(this._scene)) {
      return this._tinted(lock, swell);
    }
    // The whole padlock swells, so the Gold over it stays in register.
    lock.setScale(lock.scaleX * swell, lock.scaleY * swell);
    const pose = {
      x: lock.x,
      y: lock.y,
      w: lock.displayWidth,
      h: lock.displayHeight,
      angle: lock.rotation,
    };
    this._pose = pose;
    this._set = gemsSet(done);
    const open = beat === 'open' && this._scene.textures.exists(PADLOCK_ART.open);
    const shut = beat === 'shut' || (beat === 'open' && !open);
    const w = lock.frame.realWidth;
    const h = lock.frame.realHeight;
    this._wear(PADLOCK_ART.gold, false);
    const rows = goldRows(this._shown, h);
    this._follow(this._gold, lock, LAYER.gold, SLOTS.paintedAlpha)
      .setVisible(shut && this._shown > 0.001)
      .setCrop(0, rows.y, w, rows.height);
    PADLOCK.edge.forEach((e, i) => {
      const img = this._edges[i];
      const band = shut ? edgeRows(this._shown, h, e.band) : null;
      if (!img) return;
      this._follow(img, lock, LAYER.edge, e.alpha).setVisible(band !== null);
      if (band) img.setCrop(0, band.y, w, band.height);
    });
    if (open && this._open.texture.key !== PADLOCK_ART.open)
      this._open.setTexture(PADLOCK_ART.open);
    this._follow(this._open, lock, LAYER.gold, 1).setVisible(open);
    if (open || beat === 'burst') lock.setVisible(false);
    if (beat === 'burst') this._gems.hide();
    else this._gems.update(dtMs, pose, this._set, lock.depth + LAYER.gems, lock.alpha);
  }

  /** The old look, while the painted set is not in: a gold tint of the cage's padlock picture rises over it. */
  private _tinted(lock: Img, swell: number): void {
    this._pose = null;
    this._wear(lock.texture.key, true);
    const rows = goldRows(this._shown, lock.frame.realHeight);
    this._follow(this._gold, lock, LAYER.gold, SLOTS.fillAlpha)
      .setScale(lock.scaleX * swell, lock.scaleY * swell)
      .setVisible(this._shown > 0.001)
      .setCrop(0, rows.y, lock.frame.realWidth, rows.height);
    for (const img of [...this._edges, this._open]) img.setVisible(false);
    this._gems.hide();
  }

  /** The gold picture wears `key`, plain or as a gold tint; the bright line is the same shape filled with light. */
  private _wear(key: string, tinted: boolean): void {
    const look = `${key}|${tinted}`;
    if (this._wearing === look) return;
    this._wearing = look;
    this._gold.setTexture(key);
    if (tinted) this._gold.setTintFill(COLOUR.sunnyGold);
    else this._gold.clearTint();
    for (const img of this._edges) img.setTexture(key).setTintFill(COLOUR.cloud);
  }

  /** Lays `img` exactly over the padlock (its place, size, angle), `layer` above it, at `alpha` of its alpha. */
  private _follow(img: Img, lock: Img, layer: number, alpha: number): Img {
    return img
      .setPosition(lock.x, lock.y)
      .setScale(lock.scaleX, lock.scaleY)
      .setRotation(lock.rotation)
      .setAlpha(alpha * lock.alpha)
      .setDepth(lock.depth + layer);
  }

  /** Hides the gold, the line, Open and the gems (a burst in the air flies on). */
  hide(): void {
    for (const img of [this._gold, ...this._edges, this._open]) img.setVisible(false);
    this._gems.hide();
  }

  /** Removes every picture of the padlock's fill, gems and burst (the scene is closing). */
  destroy(): void {
    for (const img of [this._gold, ...this._edges, this._open]) img.destroy();
    this._gems.destroy();
    this._break.destroy();
  }
}
