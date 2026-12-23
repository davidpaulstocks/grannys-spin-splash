/**
 * The sling's look: two rubber bands from the launcher's fork tips to a pouch pulled back behind it,
 * a water balloon swelling in the pouch, strain marks and a ready pulse at full pull, and on release
 * the band whipping past rest and wobbling out with a launch streak.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE, bakeGraphics, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR, shade } from '../../../utils/colour';
import { view } from '../../../utils/view';
import {
  bandThin,
  isReady,
  pouchTravel,
  readyPulse,
  snapBack,
  streak,
  tension,
} from '../rig/slingFeelRules';
import { dressPouch } from '../projlook/pouchLook';
import { pouchSquash } from '../water/waterBombRules';
import { WATER_ART, bakeWaterArt } from '../water/waterTextures';
import { CTL } from './controls.data';
import type { Pt } from './slingRules';

const BAR = 'ctl-band';
const TETHER = 'ctl-bar';
const LIMIT = 'ctl-limit';
const CUP = 'ctl-cup';
const RING = 'ctl-ready';
const GLOW = 'ctl-glow';
const THICK = 22;
/** The balloon in the pouch: its size slack and how much it swells by a full pull (times the baked bomb). */
const BALLOON = { base: 1.15, swell: 0.8 };
/** Radius of the baked limit ring, px: it is scaled to the full pull. */
const LIMIT_PX = 98;
const RING_PX = 40;
/** The band's colour slack and at full strain, the ready gold, and how many strain marks. */
const RUBBER = 0xf2a54a;
const RUBBER_HOT = 0xff5a3c;
const MARKS = 4;

/** What one frame of a pull looks like. */
export interface BandFrame {
  /** The blaster's tip, where the finger went down and where it is. */
  muzzle: Pt;
  anchor: Pt;
  finger: Pt;
  /** Where the band is tied on the launcher (null: beside the muzzle). */
  forks: { l: Pt; r: Pt } | null;
  angle: number;
  power: number;
  fraction: number;
  full: number;
  tint: number;
  ms: number;
}

function mix(a: number, b: number, k: number): number {
  const ch = (s: number): number =>
    Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * k) << s;
  return ch(16) | ch(8) | ch(0);
}

export class SlingBand {
  private readonly _bands: Phaser.GameObjects.Image[];
  private readonly _tether: Phaser.GameObjects.Image;
  private readonly _cup: Phaser.GameObjects.Image;
  private readonly _pouch: Phaser.GameObjects.Image;
  private readonly _limit: Phaser.GameObjects.Image;
  private readonly _ring: Phaser.GameObjects.Image;
  private readonly _glow: Phaser.GameObjects.Image;
  private readonly _marks: Phaser.GameObjects.Image[];
  private readonly _streak: Phaser.GameObjects.Image;
  private _readyAt = -1;
  /** The release under way: when, which way, how far back the pouch was, the colour. */
  private _snap: { at: number; angle: number; back: number; tint: number } | null = null;
  /** The pouch's last place, so a release starts where the eye left it. */
  private _back = 0;

  constructor(scene: Phaser.Scene) {
    const bar = (key: string, fill: number): void =>
      bakeGraphicsRect(scene, key, 40, 8, (g) => {
        g.fillStyle(COLOUR.ink, 1).fillRoundedRect(-40, -7, 80, 14, 7);
        g.fillStyle(fill, 1).fillRoundedRect(-38, -4.5, 76, 9, 4.5);
        g.fillStyle(0xffffff, fill === 0xffffff ? 0 : 0.35).fillRoundedRect(-36, -4, 72, 3, 1.5);
      });
    bar(BAR, 0xffffff);
    bar(TETHER, COLOUR.heatOrange);
    bakeWaterArt(scene);
    bakeGraphics(scene, LIMIT, 104, (g) => {
      g.lineStyle(5, COLOUR.ink, 0.5).strokeCircle(0, 0, 98);
      g.lineStyle(3, 0xffffff, 0.8).strokeCircle(0, 0, 98);
    });
    bakeGraphics(scene, CUP, 34, (g) => {
      g.fillStyle(COLOUR.ink, 1).fillEllipse(-6, 0, 34, 62);
      g.fillStyle(0x8a5a3a, 1).fillEllipse(-6, 0, 27, 54);
      g.fillStyle(0xb37a4f, 1).fillEllipse(-9, 0, 14, 40);
    });
    bakeGraphics(scene, RING, RING_PX + 6, (g) => {
      g.lineStyle(9, COLOUR.ink, 0.35).strokeCircle(0, 0, RING_PX);
      g.lineStyle(5, 0xffffff, 1).strokeCircle(0, 0, RING_PX);
    });
    bakeGraphics(scene, GLOW, 64, (g) => {
      for (let i = 6; i >= 1; i--) g.fillStyle(0xffffff, 0.07).fillCircle(0, 0, i * 10);
    });
    const d = CTL.dotDepth - 1;
    const mk = (key: string, depth = d): Phaser.GameObjects.Image =>
      scene.add.image(0, 0, key).setScale(BAKED_SCALE).setDepth(depth).setVisible(false);
    this._glow = mk(GLOW, d - 1).setTint(COLOUR.sunnyGold);
    this._streak = mk(BAR, d - 1).setOrigin(0, 0.5);
    this._bands = [mk(BAR), mk(BAR)];
    this._tether = mk(TETHER).setAlpha(0.45);
    this._cup = mk(CUP);
    this._pouch = mk(WATER_ART.bomb, d + 1);
    this._marks = Array.from({ length: MARKS }, () => mk(BAR, d + 1).setAlpha(0.9));
    this._ring = mk(RING, d + 2).setTint(COLOUR.sunnyGold);
    this._limit = mk(LIMIT).setAlpha(0.7);
  }

  private _bar(img: Phaser.GameObjects.Image, a: Pt, b: Pt, thick: number): number {
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    img
      .setVisible(len > 1)
      .setPosition((a.x + b.x) / 2, (a.y + b.y) / 2)
      .setRotation(Math.atan2(b.y - a.y, b.x - a.x))
      .setDisplaySize(len, thick);
    return len;
  }

  /** Where the two bands start: the launcher's fork tips, or a little either side of the muzzle. */
  private _ties(muzzle: Pt, forks: { l: Pt; r: Pt } | null, angle: number): [Pt, Pt] {
    if (forks) return [forks.l, forks.r];
    const sx = -Math.sin(angle) * CTL.bandSpreadPx;
    const sy = Math.cos(angle) * CTL.bandSpreadPx;
    return [
      { x: muzzle.x + sx, y: muzzle.y + sy },
      { x: muzzle.x - sx, y: muzzle.y - sy },
    ];
  }

  /** Both bands from their ties to `to`, thinner the further they stretch. */
  private _draw(ties: [Pt, Pt], to: Pt, tint: number): void {
    const rest = Math.max(30, Math.hypot(ties[1].x - ties[0].x, ties[1].y - ties[0].y) / 2);
    ties.forEach((t, i) => {
      const img = this._bands[i] as Phaser.GameObjects.Image;
      const len = Math.hypot(to.x - t.x, to.y - t.y);
      this._bar(img, t, to, THICK * bandThin(rest, len));
      img.setTint(tint);
    });
  }

  /** One frame of a pull; returns where the water balloon hangs in the pouch. */
  show(f: BandFrame): Pt {
    const ux = Math.cos(f.angle);
    const uy = Math.sin(f.angle);
    const strain = tension(f.power);
    const travel = pouchTravel(f.muzzle.y, view.bottom, CTL.pouchRestPx, CTL.pouchBackPx);
    const back = CTL.pouchRestPx + f.fraction * travel;
    this._back = back;
    this._snap = null;
    // The strained band trembles sideways.
    const tremble = Math.sin(f.ms * 0.09) * 3 * strain;
    const pouch = {
      x: f.muzzle.x - ux * back - uy * tremble,
      y: f.muzzle.y - uy * back + ux * tremble,
    };
    const ties = this._ties(f.muzzle, f.forks, f.angle);
    this._draw(ties, pouch, mix(RUBBER, RUBBER_HOT, strain));
    this._bar(this._tether, f.anchor, f.finger, 6);
    // A water balloon, stretched along the pull, swelling and wobbling more the harder it is pulled.
    const ready = isReady(f.power);
    const q = pouchSquash(f.ms, f.power);
    const s = BAKED_SCALE * (BALLOON.base + BALLOON.swell * f.power);
    this._cup
      .setVisible(true)
      .setPosition(pouch.x - ux * 16 * s, pouch.y - uy * 16 * s)
      .setRotation(f.angle)
      .setScale(s * 1.05, s * q.across * 1.05);
    this._pouch
      .setVisible(true)
      .setPosition(pouch.x, pouch.y)
      .setRotation(f.angle)
      .setScale(s * q.along, s * q.across)
      .setTint(ready ? shade(f.tint, 1.25) : f.tint);
    dressPouch(this._pouch);
    this._limit
      .setVisible(true)
      .setPosition(f.anchor.x, f.anchor.y)
      .setScale((BAKED_SCALE * f.full) / LIMIT_PX);
    this._strain(pouch, f.angle, strain, f.ms, s);
    if (!ready) this._readyAt = -1;
    else if (this._readyAt < 0) this._readyAt = f.ms;
    const p = ready ? readyPulse(f.ms - this._readyAt) : null;
    this._ring.setVisible(!!p);
    this._glow.setVisible(!!p);
    if (p) {
      const k = (BAKED_SCALE * s * 30) / RING_PX;
      this._ring
        .setPosition(pouch.x, pouch.y)
        .setScale(k * p.scale * 1.5)
        .setAlpha(p.alpha);
      this._glow
        .setPosition(pouch.x, pouch.y)
        .setScale(s * 2.2)
        .setAlpha(0.55 + 0.35 * p.alpha);
    }
    return pouch;
  }

  /** Short strain marks flicker behind the pouch as the pull nears full. */
  private _strain(pouch: Pt, angle: number, strain: number, ms: number, s: number): void {
    this._marks.forEach((m, i) => {
      const on = strain > 0.05 && Math.floor(ms / 70 + i * 1.7) % 3 !== 0;
      m.setVisible(on);
      if (!on) return;
      const a = angle + Math.PI + (i - (MARKS - 1) / 2) * 0.5;
      const r = (40 + 8 * Math.sin(ms * 0.02 + i)) * (s / BAKED_SCALE);
      m.setPosition(pouch.x + Math.cos(a) * r, pouch.y + Math.sin(a) * r)
        .setRotation(a)
        .setDisplaySize(16 + 22 * strain, 9)
        .setTint(COLOUR.sunnyGold)
        .setAlpha(0.35 + 0.6 * strain);
    });
  }

  /** The pull was let go as a shot: the band whips forward from where the pouch was (or from `back` px, a throw with no pull). */
  release(angle: number, tint: number, ms: number, back = this._back): void {
    this._snap = { at: ms, angle, back, tint };
  }

  /** Hides the pull (the pouch, the ring, the marks); a release's whip plays on through `idle`. */
  hide(): void {
    if (!this._snap) for (const b of this._bands) b.setVisible(false);
    for (const m of this._marks) m.setVisible(false);
    for (const i of [this._tether, this._cup, this._pouch, this._limit, this._ring, this._glow])
      i.setVisible(false);
    this._readyAt = -1;
  }

  /** A frame with no pull: draws the released band's whip and the launch streak until they settle. */
  idle(muzzle: Pt, forks: { l: Pt; r: Pt } | null, ms: number): void {
    const sn = this._snap;
    if (!sn) return;
    const t = ms - sn.at;
    const back = snapBack(t, sn.back);
    if (back === null) {
      this._snap = null;
      this._streak.setVisible(false);
      for (const b of this._bands) b.setVisible(false);
      return;
    }
    const ux = Math.cos(sn.angle);
    const uy = Math.sin(sn.angle);
    const mid = {
      x: muzzle.x - ux * (back + CTL.pouchRestPx),
      y: muzzle.y - uy * (back + CTL.pouchRestPx),
    };
    this._draw(this._ties(muzzle, forks, sn.angle), mid, RUBBER);
    const st = streak(t);
    this._streak.setVisible(!!st);
    if (st)
      this._streak
        .setPosition(muzzle.x - ux * sn.back * 0.5, muzzle.y - uy * sn.back * 0.5)
        .setRotation(sn.angle)
        .setDisplaySize(sn.back * 0.5 + CTL.streakPx * st.len * (sn.back / CTL.pouchBackPx), 34)
        .setTint(sn.tint)
        .setAlpha(st.alpha);
  }

  destroy(): void {
    for (const i of [...this._bands, ...this._marks]) i.destroy();
    for (const i of [this._tether, this._cup, this._pouch, this._limit, this._ring, this._glow])
      i.destroy();
    this._streak.destroy();
  }
}
