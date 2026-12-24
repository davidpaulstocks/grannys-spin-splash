/**
 * A launcher's band on screen: two tapered strips from the fork ties to the pouch's eyelets (each in
 * two pieces, so it can sag when slack and shiver after a release), a tie over each fork tip with the
 * band's end looping round behind the fork, the stitched leather pouch, its lip over a loaded balloon,
 * and on a grand launcher a running highlight and a twinkle. All baked pictures laid each frame: no
 * shape is traced while it plays. Shared by the pull (controls/SlingBand) and the slack band (RestBand).
 */

import Phaser from 'phaser';

import { LOW_POWER } from '../../../../config';
import { BAKED_SCALE } from '../../../../utils/bake';
import { mixColour } from '../../projlook/palette';
import { BAND_THICK } from '../bandArt';
import { BEND, EYELET_SHARE, POUCH_TIE, SHIMMER, STRIP, TIE_FIT } from './band.data';
import type { BandStyle } from './band.types';
import { STRIP_HALF, STRIP_LEAD, SHARED_KEYS, bakeBand, bandLive, type BandKeys } from './bakeBand';
import { currentBandStyle, currentTether } from './bandLauncher';
import {
  bandBend,
  bandThickness,
  cupPoint,
  downNormal,
  elongation,
  matchEnds,
  shimmerAt,
  sparkleAt,
  type Pt,
} from './bandShape';
import { styleKey } from './bandStyle';

type Img = Phaser.GameObjects.Image;

/** One frame of the band. */
export interface BandPose {
  ties: readonly [Pt, Pt];
  /** Where the pouch picture's centre is, the way it opens, and its size (1: as painted). */
  cup: Pt;
  angle: number;
  cupScale: number;
  /** Squeezed across by the pull (1: not at all). */
  across?: number;
  strain: number;
  /** Ms since the band was let go, or null. */
  release: number | null;
  /** A balloon sits in the pouch: the lip wraps over it. */
  loaded: boolean;
  ms: number;
  alpha?: number;
}

/** The band's end shows this far past the fork tip, behind the launcher (the rig is drawn at 40). */
const TAIL_DEPTH = 39;
/** Two pieces of a bent band overlap this far (px of strip) so the joint never shows a gap. */
const OVERLAP = 3;

/** A point of the bent band: the curve through `a`, `m`, `b` at `t`. */
function along(a: Pt, m: Pt, b: Pt, t: number): Pt {
  const u = 1 - t;
  return {
    x: u * u * a.x + 2 * u * t * m.x + t * t * b.x,
    y: u * u * a.y + 2 * u * t * m.y + t * t * b.y,
  };
}

export class BandLook {
  private readonly _seg: Img[] = [];
  /** A wrist's second band a side (tether.data.ts `twin`). */
  private readonly _twin: Img[] = [];
  private readonly _tie: Img[] = [];
  private readonly _tail: Img[] = [];
  private readonly _glint: Img[] = [];
  private readonly _cup: Img;
  private readonly _lip: Img;
  private readonly _spark: Img;
  private _keys: BandKeys;
  private _name = '';
  private _style: BandStyle;
  /** Each side's curve this frame, for the highlight and the twinkle. */
  private readonly _curve: { a: Pt; m: Pt; b: Pt; thin: number }[] = [];

  constructor(
    private readonly _scene: Phaser.Scene,
    depth: number,
  ) {
    this._style = currentBandStyle();
    this._keys = bakeBand(_scene, this._style);
    this._name = styleKey(this._style);
    const mk = (key: string, d: number): Img =>
      _scene.add.image(0, 0, key).setDepth(d).setVisible(false).setScale(BAKED_SCALE);
    for (let i = 0; i < 6; i++)
      (i < 4 ? this._seg : this._twin).push(
        mk(this._keys.strip, depth).setOrigin(STRIP_LEAD / (2 * STRIP_HALF.w), 0.5),
      );
    for (let i = 0; i < 2; i++) {
      this._tie.push(mk(this._keys.tie, depth + 0.2));
      this._tail.push(mk(this._keys.tail, TAIL_DEPTH));
      this._glint.push(mk(SHARED_KEYS.glint, depth + 0.3).setBlendMode(Phaser.BlendModes.ADD));
    }
    this._cup = mk(this._keys.cup, depth + 0.1);
    this._lip = mk(this._keys.lip, depth + 1.2);
    this._spark = mk(SHARED_KEYS.sparkle, depth + 0.4).setBlendMode(Phaser.BlendModes.ADD);
  }

  /** Follows the launcher in Granny's hands: a new launcher's band is baked and worn. */
  private _sync(): void {
    const style = currentBandStyle();
    const name = styleKey(style);
    if (name === this._name && bandLive(this._scene, this._keys)) return;
    this._style = style;
    this._name = name;
    this._keys = bakeBand(this._scene, style);
    for (const s of [...this._seg, ...this._twin]) s.setTexture(this._keys.strip);
    this._tie.forEach((t) => t.setTexture(this._keys.tie));
    this._tail.forEach((t) => t.setTexture(this._keys.tail));
    this._cup.setTexture(this._keys.cup);
    this._lip.setTexture(this._keys.lip);
  }

  /** Lays one piece of strip from `at` along `rot`, showing its length from `u0` to `u1` (strip px). */
  private _piece(
    img: Img,
    at: Pt,
    rot: number,
    u0: number,
    u1: number,
    e: number,
    sy: number,
  ): void {
    const rs = 1 / BAKED_SCALE;
    const x0 = u0 <= 0 ? 0 : (STRIP_LEAD + u0) * rs;
    const x1 = (STRIP_LEAD + Math.min(u1, STRIP.length)) * rs;
    img
      .setVisible(true)
      .setPosition(at.x, at.y)
      .setRotation(rot)
      .setScale(BAKED_SCALE * e, sy)
      .setCrop(x0, 0, Math.max(1, x1 - x0), img.frame.height);
  }

  /** One band from its fork tie `a` to its eyelet `b`. */
  private _side(
    i: 0 | 1,
    a: Pt,
    b: Pt,
    rest: number,
    p: BandPose,
    alpha: number,
    warm: number,
  ): void {
    const s = this._style;
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    const seg0 = this._seg[i * 2] as Img;
    const seg1 = this._seg[i * 2 + 1] as Img;
    const tether = currentTether();
    const thin = tether.taut ? 1 : bandThickness(s.kind, rest, len);
    // A band longer than the strip is stretched to fit rather than cut short.
    const e = Math.max(elongation(s.kind, p.strain), len / (STRIP.length - 2));
    // A band on a small launcher is slimmer, so the launcher is not swamped by it.
    const fit = Math.max(TIE_FIT.minShare, Math.min(1, (rest * 2) / TIE_FIT.spreadPx));
    const sy = (BAKED_SCALE * BAND_THICK * thin * fit * tether.thick) / STRIP.width;
    // Even a slow phone draws the sag and the shiver: one more quad a band. A string stays straight while loaded.
    const bend = tether.taut && p.loaded ? 0 : bandBend(len, rest, p.release, i, !p.loaded);
    const n = downNormal(a, b);
    const twin = this._twin[i] as Img;
    twin
      .setVisible(tether.twin > 0)
      .setAlpha(alpha)
      .setTint(warm);
    const off = { x: n.x * tether.twin, y: n.y * tether.twin };
    const ab = Math.atan2(b.y - a.y, b.x - a.x);
    if (tether.twin > 0)
      this._piece(twin, { x: a.x + off.x, y: a.y + off.y }, ab, 0, len / e, e, sy);
    const m = { x: (a.x + b.x) / 2 + n.x * bend, y: (a.y + b.y) / 2 + n.y * bend };
    const rot0 = Math.atan2(m.y - a.y, m.x - a.x);
    if (Math.abs(bend) < BEND.straightPx) {
      this._piece(seg0, a, Math.atan2(b.y - a.y, b.x - a.x), 0, len / e, e, sy);
      seg1.setVisible(false);
    } else {
      const l1 = Math.hypot(m.x - a.x, m.y - a.y);
      const l2 = Math.hypot(b.x - m.x, b.y - m.y);
      const rot1 = Math.atan2(b.y - m.y, b.x - m.x);
      this._piece(seg0, a, rot0, 0, l1 / e + OVERLAP, e, sy);
      const start = { x: m.x - Math.cos(rot1) * l1, y: m.y - Math.sin(rot1) * l1 };
      this._piece(seg1, start, rot1, l1 / e - OVERLAP, (l1 + l2) / e, e, sy);
    }
    for (const g of [seg0, seg1]) g.setAlpha(alpha).setTint(warm);
    const tieK = BAKED_SCALE * fit * Math.max(0.78, Math.min(1, thin + 0.2));
    (this._tie[i] as Img)
      .setVisible(true)
      .setPosition(a.x + Math.cos(rot0) * 2, a.y + Math.sin(rot0) * 2)
      .setRotation(rot0)
      .setScale(tieK)
      .setAlpha(alpha);
    (this._tail[i] as Img)
      .setVisible(true)
      .setPosition(a.x - Math.cos(rot0) * 9 * fit, a.y - Math.sin(rot0) * 9 * fit)
      .setRotation(rot0)
      .setScale(tieK)
      .setAlpha(alpha);
    this._curve[i] = { a, m, b, thin };
  }

  /** One frame of the band. */
  lay(p: BandPose): void {
    this._sync();
    const alpha = p.alpha ?? 1;
    const across = p.across ?? 1;
    const k = BAKED_SCALE * p.cupScale;
    this._cup
      .setVisible(true)
      .setPosition(p.cup.x, p.cup.y)
      .setRotation(p.angle)
      .setScale(k, k * across)
      .setAlpha(alpha);
    this._lip
      .setVisible(p.loaded)
      .setPosition(p.cup.x, p.cup.y)
      .setRotation(p.angle)
      .setScale(k, k * across)
      .setAlpha(alpha);
    const ey = POUCH_TIE.y * EYELET_SHARE * across;
    const ends = matchEnds(p.ties, [
      cupPoint(p.cup, p.angle, p.cupScale, { x: POUCH_TIE.x, y: -ey }),
      cupPoint(p.cup, p.angle, p.cupScale, { x: POUCH_TIE.x, y: ey }),
    ]);
    const [t0, t1] = p.ties;
    const rest = Math.max(30, Math.hypot(t1.x - t0.x, t1.y - t0.y) / 2);
    const warm =
      this._style.kind === 'energy' ? 0xffffff : mixColour(0xffffff, 0xffc4ae, p.strain * 0.6);
    this._side(0, t0, ends[0], rest, p, alpha, warm);
    this._side(1, t1, ends[1], rest, p, alpha, warm);
    this._shine(p, alpha);
  }

  /** The running highlight and the twinkle (not on a slow phone). */
  private _shine(p: BandPose, alpha: number): void {
    const s = this._style;
    this._glint.forEach((g, i) => {
      const c = this._curve[i];
      const sh = s.shimmer && !LOW_POWER && c ? shimmerAt(p.ms, i * 0.37) : null;
      g.setVisible(!!sh);
      if (!sh || !c) return;
      const at = along(c.a, c.m, c.b, sh.t);
      const ahead = along(c.a, c.m, c.b, Math.min(1, sh.t + 0.02));
      g.setPosition(at.x, at.y)
        .setRotation(Math.atan2(ahead.y - at.y, ahead.x - at.x))
        .setScale(BAKED_SCALE * (0.8 + 0.6 * p.strain), BAKED_SCALE * c.thin * 1.3)
        .setTint(s.glow)
        .setAlpha(alpha * sh.alpha * (0.55 + 0.4 * p.strain));
    });
    const sp = s.sparkle && !LOW_POWER ? sparkleAt(p.ms) : null;
    const c = this._curve[Math.floor(p.ms / SHIMMER.sparkleMs) % 2];
    this._spark.setVisible(!!sp && !!c);
    if (!sp || !c) return;
    const at = along(c.a, c.m, c.b, sp.t);
    this._spark
      .setPosition(at.x, at.y)
      .setRotation(p.ms * 0.002)
      .setScale(BAKED_SCALE * (0.5 + 0.7 * sp.size))
      .setTint(s.glow)
      .setAlpha(alpha * sp.size);
  }

  hide(): void {
    for (const i of this._all()) i.setVisible(false);
  }

  private _all(): Img[] {
    return [
      ...this._seg,
      ...this._twin,
      ...this._tie,
      ...this._tail,
      ...this._glint,
      this._cup,
      this._lip,
      this._spark,
    ];
  }

  destroy(): void {
    for (const i of this._all()) i.destroy();
  }
}
