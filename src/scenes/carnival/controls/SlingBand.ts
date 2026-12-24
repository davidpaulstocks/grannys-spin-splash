/**
 * The sling's look: two rubber bands from the launcher's fork tips to a pouch pulled back behind it,
 * a water balloon swelling in the pouch, strain marks and a ready pulse at full pull, and on release
 * the band whipping past rest and wobbling out with a launch streak. On a launcher painted without its
 * band the pull starts from the slack band's own pouch (rig/RestBand) and the whip settles back onto it.
 * A launcher with no band at all (a spring, a catapult: its `seat`) gets no band and no pouch: its shot
 * sits in its cup and rides with the picture, and the strain, the ready pulse and the streak play there.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR, shade } from '../../../utils/colour';
import { view } from '../../../utils/view';
import { BAND_ART, CUP_SCALE, RING_PX, bakeBandArt, bandImage } from '../rig/bandArt';
import { BandLook } from '../rig/band/BandLook';
import { emptyCupAt } from '../rig/band/bandShape';
import { takeBand } from '../rig/RestBand';
import {
  FEEL,
  isReady,
  loadPop,
  pouchTravel,
  readyPulse,
  snapBack,
  streak,
  tension,
} from '../rig/slingFeelRules';
import { capPouch, dressPouch } from '../projlook/pouchLook';
import { notePouch } from '../projlook/pouchRecord';
import { SEATED_SHOT } from '../launchers/art/newArtLook.data';
import { pouchSquash } from '../water/waterBombRules';
import { WATER_ART, bakeWaterArt } from '../water/waterTextures';
import { CTL } from './controls.data';
import { eachFrameAfterUpdate } from './afterUpdate';
import type { Pt } from './slingRules';

/** The balloon in the pouch: its size slack and how much it swells by a full pull (times the baked bomb). */
const BALLOON = { base: 1.15, swell: 0.8 };
/** The pouch picture is drawn this much bigger than the balloon's scale, and the balloon sits this far in front of its centre (its own px). */
const CUP_FIT = 1.05;
const BALL_IN_CUP = 15;
const MARKS = 4;

/** Where the band is tied; a launcher painted without its band also says where its slack pouch hangs. */
export interface BandTies {
  l: Pt;
  r: Pt;
  rest?: Pt;
  restPx?: number;
  /** A launcher with no band: where its shot sits (no band or pouch is drawn), how big against a pocket launcher upright, and the most its longest side may span (its cup). */
  seat?: Pt;
  seatScale?: number;
  seatMax?: number | undefined;
  /** A band launcher of the new art: its pouch shot sized with the rig, not in fixed px (absent: 1), and the most it may span. */
  pouchScale?: number;
  pouchMax?: number | undefined;
}

/** What one frame of a pull looks like. */
export interface BandFrame {
  /** The blaster's tip, where the finger went down and where it is. */
  muzzle: Pt;
  anchor: Pt;
  finger: Pt;
  /** Where the band is tied on the launcher (null: beside the muzzle). */
  forks: BandTies | null;
  angle: number;
  power: number;
  fraction: number;
  full: number;
  tint: number;
  ms: number;
}

const lerp = (a: Pt, b: Pt, k: number): Pt => ({
  x: a.x + (b.x - a.x) * k,
  y: a.y + (b.y - a.y) * k,
});

export class SlingBand {
  /** The band itself: strips, ties, pouch (rig/band). */
  private readonly _look: BandLook;
  private readonly _tether: Phaser.GameObjects.Image;
  private readonly _pouch: Phaser.GameObjects.Image;
  private readonly _limit: Phaser.GameObjects.Image;
  private readonly _ring: Phaser.GameObjects.Image;
  private readonly _glow: Phaser.GameObjects.Image;
  private readonly _marks: Phaser.GameObjects.Image[];
  private readonly _streak: Phaser.GameObjects.Image;
  private _readyAt = -1;
  /** When this pull began (the balloon is loaded then), or -1 between pulls. */
  private _loadAt = -1;
  /** The release under way: when, which way, how far back the pouch was, the colour. */
  private _snap: { at: number; angle: number; back: number; tint: number } | null = null;
  /** The pouch's last place, so a release starts where the eye left it. */
  private _back = 0;
  /** A whip to lay after this frame's update (`idle`), and the hook that lays it. */
  private _idleFor: { muzzle(): Pt; forks?(): BandTies | null } | null = null;
  private readonly _offAfter: () => void;

  constructor(private readonly _scene: Phaser.Scene) {
    bakeBandArt(_scene);
    bakeWaterArt(_scene);
    const d = CTL.dotDepth - 1;
    const mk = (key: string, depth = d): Phaser.GameObjects.Image => bandImage(_scene, key, depth);
    this._glow = mk(BAND_ART.glow, d - 1).setTint(COLOUR.sunnyGold);
    this._streak = mk(BAND_ART.bar, d - 1).setOrigin(0, 0.5);
    this._look = new BandLook(_scene, d);
    this._tether = mk(BAND_ART.tether).setAlpha(0.45);
    this._pouch = mk(WATER_ART.bomb, d + 1);
    this._marks = Array.from({ length: MARKS }, () => mk(BAND_ART.bar, d + 1).setAlpha(0.9));
    this._ring = mk(BAND_ART.ring, d + 2).setTint(COLOUR.sunnyGold);
    this._limit = mk(BAND_ART.limit).setAlpha(0.7);
    this._offAfter = eachFrameAfterUpdate(_scene, () => {
      const h = this._idleFor;
      this._idleFor = null;
      if (h) this._whip(h.muzzle(), h.forks?.() ?? null, _scene.time.now);
    });
  }

  /** Where the two bands start: the launcher's fork tips, or a little either side of the muzzle. */
  private _ties(muzzle: Pt, forks: BandTies | null, angle: number): [Pt, Pt] {
    if (forks) return [forks.l, forks.r];
    const sx = -Math.sin(angle) * CTL.bandSpreadPx;
    const sy = Math.cos(angle) * CTL.bandSpreadPx;
    return [
      { x: muzzle.x + sx, y: muzzle.y + sy },
      { x: muzzle.x - sx, y: muzzle.y - sy },
    ];
  }

  /** One frame of a pull; returns where the water balloon hangs in the pouch. */
  show(f: BandFrame): Pt {
    takeBand(this._scene);
    const ux = Math.cos(f.angle);
    const uy = Math.sin(f.angle);
    const strain = tension(f.power);
    const restPx = f.forks?.restPx ?? CTL.pouchRestPx;
    const travel = pouchTravel(f.muzzle.y, view.bottom, restPx, CTL.pouchBackPx);
    const back = restPx + f.fraction * travel;
    this._back = back - restPx;
    this._snap = null;
    if (this._loadAt < 0) this._loadAt = f.ms;
    const load = loadPop(f.ms - this._loadAt);
    // The strained band trembles sideways.
    const tremble = Math.sin(f.ms * 0.09) * 3 * strain;
    let pouch = {
      x: f.muzzle.x - ux * back - uy * tremble,
      y: f.muzzle.y - uy * back + ux * tremble,
    };
    // The slack pouch is picked up where it hung: no jump as the pull begins.
    if (f.forks?.rest) pouch = lerp(f.forks.rest, pouch, load.at);
    // No band: the shot sits in the cup, nozzle or muzzle and rides with the picture.
    const seat = f.forks?.seat;
    if (seat) pouch = { x: seat.x, y: seat.y };
    // The press-to-finger line and the circle round the press are drawn by the aim's pull gauge.
    // A water balloon, stretched along the pull, swelling and wobbling more the harder it is pulled.
    const ready = isReady(f.power);
    const q = pouchSquash(f.ms, f.power);
    const seated = seat ? SEATED_SHOT * (f.forks?.seatScale ?? 1) : (f.forks?.pouchScale ?? 1);
    const s = BAKED_SCALE * (BALLOON.base + BALLOON.swell * f.power) * seated;
    // The leather cradles the balloon from behind; the band pinches it a little across as it strains.
    const cupK = (s / BAKED_SCALE) * CUP_FIT;
    if (seat) this._look.hide();
    else
      this._look.lay({
        ties: this._ties(f.muzzle, f.forks, f.angle),
        cup: { x: pouch.x - ux * BALL_IN_CUP * cupK, y: pouch.y - uy * BALL_IN_CUP * cupK },
        angle: f.angle,
        cupScale: cupK,
        across: q.across * (1 - 0.12 * strain),
        strain: f.fraction,
        release: null,
        loaded: true,
        ms: f.ms,
      });
    this._pouch
      .setVisible(true)
      .setPosition(pouch.x, pouch.y)
      .setRotation(f.angle)
      .setScale(s * q.along * load.size, s * q.across * load.size)
      .setTint(ready ? shade(f.tint, 1.25) : f.tint);
    dressPouch(this._pouch);
    capPouch(this._pouch, seat ? f.forks?.seatMax : f.forks?.pouchMax);
    notePouch(this._pouch, f.ms);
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
    if (!this._snap) this._look.hide();
    for (const m of this._marks) m.setVisible(false);
    for (const i of [this._tether, this._pouch, this._limit, this._ring, this._glow])
      i.setVisible(false);
    this._readyAt = -1;
    this._loadAt = -1;
  }

  /**
   * A frame with no pull: the released band's whip and the launch streak, until they settle. The slack band
   * steps aside now; the whip is laid after the scene's update, from the frame the rig shows then (a release's
   * first frame: the released frame's ties, not the drawn frame's of a moment ago).
   */
  idle(host: { muzzle(): Pt; forks?(): BandTies | null }): void {
    const sn = this._snap;
    if (!sn) return;
    if (snapBack(this._scene.time.now - sn.at, sn.back) !== null) takeBand(this._scene);
    this._idleFor = host;
  }

  private _whip(muzzle: Pt, forks: BandTies | null, ms: number): void {
    const sn = this._snap;
    if (!sn) return;
    const t = ms - sn.at;
    const back = snapBack(t, sn.back);
    if (back === null) {
      this._snap = null;
      this._streak.setVisible(false);
      this._look.hide();
      return;
    }
    const ux = Math.cos(sn.angle);
    const uy = Math.sin(sn.angle);
    const rest = back + (forks?.restPx ?? CTL.pouchRestPx);
    let mid = { x: muzzle.x - ux * rest, y: muzzle.y - uy * rest };
    // The empty pouch rides the whip and comes to hang where the slack band will hold it.
    if (forks?.rest) mid = lerp(mid, forks.rest, (t / FEEL.snapMs) ** 2);
    // No band to whip: only the streak leaves the cup.
    const behind = forks?.seat ? 0 : sn.back * 0.5;
    if (forks?.seat) this._look.hide();
    else
      this._look.lay({
        ties: this._ties(muzzle, forks, sn.angle),
        cup: emptyCupAt(mid, sn.angle, CUP_SCALE),
        angle: sn.angle,
        cupScale: CUP_SCALE,
        strain: 0,
        release: t,
        loaded: false,
        ms,
      });
    const st = streak(t);
    this._streak.setVisible(!!st);
    if (st)
      this._streak
        .setPosition(muzzle.x - ux * behind, muzzle.y - uy * behind)
        .setRotation(sn.angle)
        .setDisplaySize(behind + CTL.streakPx * st.len * (sn.back / CTL.pouchBackPx), 34)
        .setTint(sn.tint)
        .setAlpha(st.alpha);
  }

  destroy(): void {
    this._offAfter();
    for (const i of this._marks) i.destroy();
    for (const i of [this._tether, this._pouch, this._limit, this._ring, this._glow]) i.destroy();
    this._look.destroy();
    this._streak.destroy();
  }
}
