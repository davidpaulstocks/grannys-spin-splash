/**
 * The salvo, seen: the player's own bombs (the picture in the pouch, painted or baked) thrown one after
 * another up the fan, each with its wake and a few beads of water, wobbling, and bursting where it lands
 * with a normal bomb's splash. Pooled pictures, stepped once a frame; nothing is made during play.
 */

import Phaser from 'phaser';

import { lightFx } from '../../../../systems/lightFx';
import { BAKED_SCALE } from '../../../../utils/bake';
import { perspective } from '../../projlook/lookRules';
import type { PouchArt } from '../../projlook/pouchLook';
import { BLA, warmBlastArt } from '../blastArt';
import type { Pt } from '../chargeRules';
import { mix as mixTint } from '../RefinedBlast';
import { SALVO, SALVO_LOOK as L } from './salvo.data';
import type { SalvoBomb } from './salvoRules';
import { SALVO_TRAIL, warmTrail } from './trailArt';

type Img = Phaser.GameObjects.Image;

interface Flying {
  readonly img: Img;
  readonly wake: Img;
  readonly beads: Img[];
  bomb: SalvoBomb | null;
  lead: boolean;
  from: Pt;
  r: number;
}

/** What a salvo is thrown with. */
export interface SalvoThrow {
  readonly muzzle: Pt;
  /** Where the pouch's balloon hung: the lead bomb leaves from there. */
  readonly pouch: Pt;
  readonly dress: PouchArt;
  /** A bomb's radius where it lands, px. */
  readonly r: number;
  readonly tint: number;
  /** A bomb lands at (x, y), flying along `angle`. */
  land(x: number, y: number, angle: number): void;
}

export class BombSalvo {
  private readonly _pool: Flying[] = [];
  private _t0 = 0;
  private _throw: SalvoThrow | null = null;
  private readonly _step: () => void;

  constructor(private readonly _scene: Phaser.Scene) {
    warmBlastArt(_scene);
    warmTrail(_scene);
    const low = lightFx();
    const max = SALVO.steps[SALVO.steps.length - 1];
    const n = (low ? max?.low : max?.count) ?? 0;
    const mk = (key: string, depth: number): Img =>
      _scene.add.image(0, 0, key).setDepth(depth).setVisible(false);
    for (let i = 0; i < n; i++)
      this._pool.push({
        // The first out is drawn over those behind it.
        img: mk(BLA.bead, L.depth + (n - i) * 0.01),
        wake: mk(SALVO_TRAIL, L.depth - 0.1).setOrigin(1, 0.5),
        beads: Array.from({ length: low ? L.beadsLow : L.beads }, () =>
          mk(BLA.bead, L.depth - 0.05),
        ),
        bomb: null,
        lead: false,
        from: { x: 0, y: 0 },
        r: 0,
      });
    this._step = () => this._frame();
    _scene.events.on(Phaser.Scenes.Events.UPDATE, this._step);
  }

  /** Throws `bombs` now (any still flying from the last salvo are put away). */
  play(bombs: readonly SalvoBomb[], t: SalvoThrow): void {
    this.clear();
    this._t0 = this._scene.time.now;
    this._throw = t;
    const src = this._scene.textures.getFrame(t.dress.key);
    const long = (Math.max(src.width, src.height) * BAKED_SCALE) / t.dress.r;
    const most = Math.min(SALVO.maxR, SALVO.maxLongPx / long);
    const base = Math.min(t.r, most / SALVO.leadMul);
    this._pool.forEach((f, i) => {
      f.bomb = bombs[i] ?? null;
      if (!f.bomb) return;
      f.lead = i === 0;
      f.from = f.lead ? t.pouch : t.muzzle;
      f.r = base * (f.lead ? SALVO.leadMul : 1 - 0.18 * ((i * 0.618) % 1));
      f.img.setTexture(t.dress.key).clearTint();
      f.wake.setTint(mixTint(t.tint, 0xffffff, L.trailWhite));
      f.beads.forEach((b) => b.setTint(t.tint));
    });
    this._frame();
  }

  private _frame(): void {
    const t = this._throw;
    if (!t) return;
    const age = this._scene.time.now - this._t0;
    let live = false;
    for (const f of this._pool) {
      if (!f.bomb) continue;
      live = true;
      const at = age - f.bomb.leaveMs;
      if (at < 0) continue;
      const p = at / f.bomb.flyMs;
      if (p < 1) this._fly(f, f.bomb, t, p, at);
      else this._land(f, f.bomb, t);
    }
    if (!live) this._throw = null;
  }

  private _fly(f: Flying, b: SalvoBomb, t: SalvoThrow, p: number, at: number): void {
    const dx = b.x - f.from.x;
    const dy = b.y - f.from.y;
    const dist = Math.max(1, Math.hypot(dx, dy));
    const bow = b.bow * Math.min(SALVO.bowMaxPx, dist * SALVO.bowShare);
    const side = bow * 4 * p * (1 - p);
    const x = f.from.x + dx * p - (dy / dist) * side;
    const y = f.from.y + dy * p + (dx / dist) * side;
    const heading = Math.atan2(dy, dx) + Math.atan2(bow * 4 * (1 - 2 * p), dist);
    const r = f.r * perspective(p);
    const jelly = L.stretch + L.wobble * Math.sin(at * L.wobbleRate + b.leaveMs);
    const k = (r / t.dress.r) * BAKED_SCALE;
    f.img
      .setVisible(true)
      .setPosition(x, y)
      .setRotation(heading + L.rock * Math.sin(at * 0.017 + b.leaveMs))
      .setScale(k * jelly, k / Math.sqrt(jelly));
    if (f.lead) f.img.setDepth(p < L.leadOver ? L.leadDepth : L.depth + 0.5);
    const cos = Math.cos(heading);
    const sin = Math.sin(heading);
    const len = Math.min(r * L.wakeLenR, dist * p + r * 0.5);
    f.wake
      .setVisible(true)
      .setPosition(x - cos * r * L.wakeBackR, y - sin * r * L.wakeBackR)
      .setRotation(heading)
      .setAlpha(L.wakeAlpha)
      .setDisplaySize(len, r * L.wakeWidthR);
    // Beads hang behind it, falling back and shrinking, over and over.
    f.beads.forEach((d, i) => {
      const q = (at / L.beadMs + i / f.beads.length) % 1;
      const s = (i % 2 ? 1 : -1) * r * (0.5 + 0.5 * q);
      const back = r * (0.8 + 2.4 * q);
      d.setVisible(true)
        .setPosition(x - cos * back - sin * s, y - sin * back + cos * s)
        .setScale((1 - 0.7 * q) * (r / 50))
        .setAlpha(1 - q);
    });
  }

  private _land(f: Flying, b: SalvoBomb, t: SalvoThrow): void {
    this._hide(f);
    t.land(b.x, b.y, Math.atan2(b.y - f.from.y, b.x - f.from.x));
  }

  private _hide(f: Flying): void {
    f.bomb = null;
    f.img.setVisible(false);
    f.wake.setVisible(false);
    f.beads.forEach((d) => d.setVisible(false));
  }

  /** Puts every bomb away. */
  clear(): void {
    for (const f of this._pool) this._hide(f);
    this._throw = null;
  }

  destroy(): void {
    this._scene.events.off(Phaser.Scenes.Events.UPDATE, this._step);
    for (const f of this._pool) [f.img, f.wake, ...f.beads].forEach((o) => o.destroy());
  }
}
