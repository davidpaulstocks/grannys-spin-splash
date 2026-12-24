/**
 * The launcher's name on screen (replaces the blue pill ribbon; docs/CARNIVAL_ECONOMY_LOOP_STRATEGY.md
 * section 5.2): one baked picture (`nameArt.ts`) that slams in at REVEAL under the launcher held up
 * (from 2.4 times its size, overshooting, with a wobble), rides with it, shrinks to a small copy during
 * the dive and docks where the ribbon docked, stays two seconds and fades. Its tier's glints twinkle
 * round it (pooled sparks) and the rarest have a turning starburst behind. No input is taken. It
 * leaves room under itself for a chip (`chipAnchor`).
 */

import Phaser from 'phaser';

import { RENDER_SCALE } from '../../../../config';
import { bakeGraphics } from '../../../../utils/bake';
import { view } from '../../../../utils/view';
import { Sparkles } from '../../purse/Sparkles';
import { bakeName, type BakedName } from './nameArt';
import { GLINT, NAME } from './name.data';
import {
  dockAlpha,
  flourishOf,
  nameDensity,
  namePlace,
  slamAt,
  type NameRoom,
  type NameSide,
} from './nameRules';

const BURST = 'name-burst';
const BURST_R = 200;
const EDGE_PX = 8;

type Phase = 'off' | 'held' | 'travel' | 'docked';

interface Pt {
  readonly x: number;
  readonly y: number;
}

function bakeBurst(scene: Phaser.Scene): void {
  bakeGraphics(scene, BURST, BURST_R, (g) => {
    g.fillStyle(0xffffff, 1);
    const n = 14;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const b = a + Math.PI / n;
      g.fillTriangle(
        0,
        0,
        Math.cos(a) * BURST_R,
        Math.sin(a) * BURST_R,
        Math.cos(b) * BURST_R,
        Math.sin(b) * BURST_R,
      );
    }
  });
}

export class NameMark {
  private readonly _img: Phaser.GameObjects.Image;
  private readonly _burst: Phaser.GameObjects.Image;
  private readonly _glints: Sparkles;
  private _baked: (BakedName & { id: string }) | null = null;
  /** A name baked ahead, waiting for its REVEAL. */
  private _next: (BakedName & { id: string }) | null = null;
  private _phase: Phase = 'off';
  private _t = 0;
  private _scale = 1;
  /** Held up, the name's size to fit beside the picture (`namePlace`). */
  private _fit = 1;
  /** The side of the picture chosen at the slam (kept while it is held up). */
  private _side: NameSide | null = null;
  private _from: Pt = { x: 0, y: 0 };
  private _to: Pt = { x: 0, y: 0 };
  private _fromScale = 1;
  private _toScale = 1;
  private _travelMs = 1;
  private _glintsN = 0;
  private _glintIn = 0;
  private _warm = 0;
  private readonly _d = nameDensity(RENDER_SCALE);

  constructor(private readonly _scene: Phaser.Scene) {
    bakeBurst(_scene);
    this._burst = _scene.add
      .image(0, 0, BURST)
      .setDepth(NAME.depth - 0.5)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setVisible(false);
    this._img = _scene.add.image(0, 0, '__DEFAULT').setDepth(NAME.depth).setVisible(false);
    this._glints = new Sparkles(_scene, 8, NAME.depth + 0.5);
  }

  get shown(): boolean {
    return this._phase !== 'off';
  }

  /** The word's width at scale 1 (0 when none is baked). */
  get width(): number {
    return this._baked?.w ?? 0;
  }

  /** Bakes the name of launcher `id` ahead of its reveal (nothing if it is already baked for this view). */
  prepare(id: string, name: string, rank: number, colour: string): void {
    const key = `name-${id}-${view.portrait ? 'p' : 'l'}-${Math.round(view.width)}`;
    if (this._baked?.key === key || this._next?.key === key) return;
    const b = bakeName(this._scene, key, name, rank, colour, view.width, view.portrait, this._d);
    this._drop(this._next);
    this._next = { ...b, id };
    // Sent to the graphics chip now, unseen, so the reveal's frame does not upload it (never while a
    // name is still on screen: that one is not touched).
    if (this._phase !== 'off') return;
    this._img.setTexture(key).setPosition(-9999, -9999).setAlpha(0.01).setVisible(true);
    this._warm = 2;
  }

  /** Whether launcher `id`'s name is baked. */
  ready(id: string): boolean {
    return this._next?.id === id || this._baked?.id === id;
  }

  /** Frees a baked name's texture. */
  private _drop(b: BakedName | null): void {
    if (b && this._scene.textures.exists(b.key)) this._scene.textures.remove(b.key);
  }

  /** REVEAL: the name slams in under the picture held up (`pic`: its centre and height); `rank` its tier. */
  slam(pic: { x: number; y: number; h: number }, rank: number, tint: number): void {
    const next = this._next;
    if (next) {
      const old = this._baked;
      this._baked = next;
      this._next = null;
      if (old && old.key !== next.key && this._scene.textures.exists(old.key))
        this._scene.textures.remove(old.key);
      this._img.setTexture(next.key).setOrigin(next.ox / next.w, next.oy / next.h);
    }
    if (!this._baked) return;
    this._phase = 'held';
    this._side = null;
    this._t = 0;
    this._scale = 1;
    const fl = flourishOf(rank);
    this._glintsN = fl.glints;
    this._burst.setVisible(fl.burst).setTint(tint).setAlpha(0);
    this._img.setVisible(true).setAlpha(1);
    this.ride(pic);
  }

  /** While held up: stays under the picture. */
  /** What the name keeps clear of while held up (the driver sets it each frame). */
  room: NameRoom = { rigTop: Infinity, hudBottom: -Infinity };

  ride(pic: { x: number; y: number; h: number }): void {
    if (this._phase !== 'held' || !this._baked) return;
    const place = namePlace(pic, this._baked.h, this.room, this._side);
    this._side = place.side;
    this._fit = place.scale;
    this._to = this._clamp(place, place.scale);
  }

  /** The dive: shrinks to its docked size and travels to `dock` over `ms`. */
  travel(dock: Pt, dockScale: number, ms: number): void {
    if (this._phase === 'off') return;
    this._phase = 'travel';
    this._t = 0;
    this._from = { x: this._img.x, y: this._img.y };
    this._fromScale = this._scale;
    this._to = dock;
    this._toScale = dockScale;
    this._travelMs = Math.max(1, ms);
  }

  /** The catch: docked where it is, staying `stayMs`, then fading. */
  dock(dock: Pt, dockScale: number): void {
    if (this._phase === 'off') return;
    this._phase = 'docked';
    this._t = 0;
    this._to = dock;
    this._scale = dockScale;
  }

  /** Where a chip can hang under the name: its top centre, the name's scale and its alpha (null while hidden). */
  chipAnchor(): { x: number; y: number; scale: number; alpha: number } | null {
    if (this._phase === 'off' || !this._baked) return null;
    const s = this._scale;
    const y = this._img.y + this._baked.bottom * s + 6 * s;
    return { x: this._img.x, y, scale: s, alpha: this._img.alpha };
  }

  /** Gone at once (a villain's warning, a heart lost). */
  hide(): void {
    this._phase = 'off';
    this._img.setVisible(false);
    this._burst.setVisible(false);
    this._glints.clear();
  }

  update(dtMs: number): void {
    this._glints.update(dtMs);
    if (this._warm > 0 && --this._warm === 0 && this._phase === 'off') this._img.setVisible(false);
    if (this._phase === 'off' || !this._baked) return;
    this._t += dtMs;
    let rot = 0;
    let alpha = 1;
    let at = this._to;
    let sx = 0;
    let sy = 0;
    if (this._phase === 'held') {
      const s = slamAt(this._t);
      this._scale = s.scale * this._fit;
      rot = s.rot;
      // The slam never runs off the view: past what fits it stretches the other way (squash and stretch).
      const b = this._baked;
      sx = Math.min(this._scale, Math.max(this._fit, (view.width - 2 * EDGE_PX) / b.w));
      sy = Math.min(this._scale, Math.max(this._fit, (view.height - 2 * EDGE_PX) / b.h));
      at = this._clamp(this._to, sx);
    } else if (this._phase === 'travel') {
      const k = Math.min(1, this._t / this._travelMs);
      const e = k * k * (3 - 2 * k);
      this._scale = this._fromScale + (this._toScale - this._fromScale) * e;
      at = {
        x: this._from.x + (this._to.x - this._from.x) * e,
        y: this._from.y + (this._to.y - this._from.y) * e,
      };
    } else {
      alpha = dockAlpha(this._t);
      if (alpha <= 0) return this.hide();
    }
    const d = this._d;
    this._img
      .setPosition(at.x, at.y)
      .setScale((sx || this._scale) / d, (sy || this._scale) / d)
      .setRotation(rot)
      .setAlpha(alpha);
    this._burstFrame(at, alpha);
    this._twinkle(at, dtMs);
  }

  private _burstFrame(at: Pt, alpha: number): void {
    if (!this._burst.visible || !this._baked) return;
    const r = this._baked.w * GLINT.burstShare * this._scale;
    const fade = this._phase === 'held' ? Math.min(1, this._t / 200) : 0.6;
    this._burst
      .setPosition(at.x, at.y)
      .setScale(r / BURST_R / RENDER_SCALE)
      .setRotation((this._t / 1000) * GLINT.burstSpin + (this._phase === 'held' ? 0 : 1))
      .setAlpha(GLINT.burstAlpha * fade * alpha);
  }

  private _twinkle(at: Pt, dtMs: number): void {
    if (this._glintsN <= 0 || !this._baked || this._phase === 'docked') return;
    this._glintIn -= dtMs;
    if (this._glintIn > 0) return;
    this._glintIn = GLINT.periodMs / this._glintsN;
    const b = this._baked;
    const s = this._scale;
    const x = at.x + (Math.random() * b.w - b.ox) * s;
    const y = at.y + (Math.random() * b.h - b.oy) * s;
    this._glints.put(x, y, GLINT.scale * Math.max(0.5, s), GLINT.periodMs);
  }

  /** `p`, moved so a word at `scale` stays inside the view. */
  private _clamp(p: Pt, scale: number): Pt {
    const b = this._baked;
    if (!b) return p;
    const lo = view.left + EDGE_PX + b.ox * scale;
    const hi = view.right - EDGE_PX - (b.w - b.ox) * scale;
    const y = Math.min(p.y, view.bottom - EDGE_PX - (b.h - b.oy) * scale);
    return { x: lo > hi ? (view.left + view.right) / 2 : Math.min(hi, Math.max(lo, p.x)), y };
  }

  destroy(): void {
    this._img.destroy();
    this._burst.destroy();
    this._drop(this._next);
    this._glints.destroy();
    if (this._baked && this._scene.textures.exists(this._baked.key))
      this._scene.textures.remove(this._baked.key);
  }
}
