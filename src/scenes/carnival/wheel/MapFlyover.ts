/**
 * The aeroplane's fly-over of the game's painted map (the wheel's second half): a high shot of the map,
 * a toy plane banking along a dotted arc from the place just freed to the world landed on, its shadow
 * on the ground, clouds sliding past, the camera following and quickening, then a fast zoom down on the
 * landed place, a whoosh of vignette and a flash. The map's own painted panels are drawn as pictures
 * (the tall map upright, the wide one sideways), only those on the way; a panel that has not arrived
 * is the map's mist colour until it does. `ready` says whether the start and the destination are in,
 * so the caller can fall back to the paper board instead of waiting.
 */

import Phaser from 'phaser';

import { COLOUR_HEX } from '../../../utils/colour';
import { LOW_POWER } from '../../../config';
import { textStyle } from '../../../utils/typography';
import { dropFlightPanels, geoFor, neededPanels, panelIn } from './flyPanels';
import { SPRITE_KEYS } from '../../../assets/keys';
import { arcAt, flyAt, placePx, type MapGeo, type Pt } from './flyRules';
import { FlyPlane } from './FlyPlane';
import { bakeCloud, bakePlateKey, bakeStarPin, bakeTarget, bakeVignette, bakeWhite } from './upliftArt';
import { bakeDot } from './wheelArt';
import { worldLabel } from './WheelDeck';
import type { Screen } from './upliftRules';

const MIST = 0xcfe6c0;
const TRAIL_DOTS = 34;
const CLOUDS = LOW_POWER ? 4 : 8;
/** Screen sizes (logical px) of the markers. */
const PIN_PX = 30;

interface Cloud {
  readonly img: Phaser.GameObjects.Image;
  readonly bx: number;
  readonly by: number;
  readonly par: number;
}

export class MapFlyover {
  readonly root: Phaser.GameObjects.Container;
  private readonly _geo: MapGeo;
  private readonly _a: Pt;
  private readonly _b: Pt;
  private readonly _need: readonly number[];
  private readonly _world: Phaser.GameObjects.Container;
  private readonly _panels = new Map<number, Phaser.GameObjects.Image>();
  private readonly _dots: Phaser.GameObjects.Image[] = [];
  private readonly _pins: { img: Phaser.GameObjects.Image; at: Pt }[] = [];
  private readonly _target: Phaser.GameObjects.Image;
  private readonly _plane: FlyPlane;
  private readonly _clouds: Cloud[] = [];
  private readonly _vignette: Phaser.GameObjects.Image;
  private readonly _flash: Phaser.GameObjects.Image;
  private readonly _label: Phaser.GameObjects.Text;
  private readonly _plate: Phaser.GameObjects.Image;
  private _fitScale = 1;
  private _landing: Pt = { x: 0, y: 0 };
  private readonly _w: number;
  private readonly _h: number;

  /** Null when a place is not on the map. */
  static tryMake(
    scene: Phaser.Scene,
    screen: Screen,
    fromId: string,
    toId: string,
    done: ReadonlySet<string>,
    /** The reveal's flight: the name has been read on the card and the sequence has had its one flash, so neither shows. */
    quiet = false,
  ): MapFlyover | null {
    const w = screen.right - screen.left;
    const h = screen.bottom - screen.top;
    const g = geoFor(w, h);
    if (!placePx(g, fromId) || !placePx(g, toId)) return null;
    return new MapFlyover(scene, screen, g, fromId, toId, done, quiet);
  }

  private constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _screen: Screen,
    g: MapGeo,
    fromId: string,
    toId: string,
    done: ReadonlySet<string>,
    private readonly _quiet: boolean,
  ) {
    const scene = _scene;
    this._geo = g;
    this._w = _screen.right - _screen.left;
    this._h = _screen.bottom - _screen.top;
    this._a = placePx(g, fromId) as Pt;
    this._b = placePx(g, toId) as Pt;
    this._need = neededPanels(fromId, toId, this._w, this._h) ?? [];
    this.root = scene.add.container(0, 0).setVisible(false);
    const cx = (_screen.left + _screen.right) / 2;
    const cy = (_screen.top + _screen.bottom) / 2;
    // The map's mist colour behind everything (it covers the screen at any camera).
    const back = scene.add.image(cx, cy, bakeWhite(scene)).setDisplaySize(this._w + 8, this._h + 8).setTint(MIST);
    this.root.add(back);
    this._world = scene.add.container(0, 0);
    this.root.add(this._world);
    // Dotted trail and pins live on the map (sized in screen px each frame).
    const dotKey = bakeDot(scene, 5, 0xff6ba8);
    for (let i = 0; i < TRAIL_DOTS; i++) {
      const d = scene.add.image(0, 0, dotKey).setVisible(false);
      this._dots.push(d);
      this._world.add(d);
    }
    const pinKey = bakeStarPin(scene);
    for (const id of done) {
      const at = placePx(g, id);
      if (!at || id === toId) continue;
      const img = scene.add.image(at.x, at.y, pinKey);
      this._pins.push({ img, at });
      this._world.add(img);
    }
    this._target = scene.add.image(this._b.x, this._b.y, bakeTarget(scene));
    this._world.add(this._target);
    this._plane = new FlyPlane(scene, Math.min(this._w, this._h) * (this._h > this._w ? 0.2 : 0.17));
    this.root.add(this._plane.shadow);
    for (let i = 0; i < CLOUDS; i++) {
      const sz = (0.3 + ((i * 37) % 10) / 14) * Math.min(this._w, 900);
      const img = scene.add.image(0, 0, bakeCloud(scene, i % 2)).setDisplaySize(sz, sz / 2).setAlpha(0);
      this._clouds.push({ img, bx: ((i * 173) % 100) / 100, by: ((i * 61 + 17) % 100) / 100, par: 1.3 + ((i * 29) % 10) / 12 });
      this.root.add(img);
    }
    this.root.add(this._plane.plane);
    this._vignette = scene.add.image(cx, cy, bakeVignette(scene)).setDisplaySize(this._w * 1.5, this._h * 1.5).setAlpha(0);
    this._vignette.setVisible(!LOW_POWER);
    const ls = textStyle('displayXL', COLOUR_HEX.cloud, COLOUR_HEX.ink);
    this._label = scene.add
      .text(cx, _screen.top + this._h * 0.14, worldLabel(toId), { ...ls, fontSize: `${Math.round(Math.min(84, this._w * 0.115))}px` })
      .setOrigin(0.5)
      .setAlpha(0);
    this._fitScale = Math.min(1, (this._w * 0.9) / Math.max(1, this._label.width));
    this._plate = scene.add
      .image(cx, this._label.y, bakePlateKey(scene, this._label.width + 70, this._label.height + 24, false))
      .setTint(0x1f2138)
      .setAlpha(0);
    this._flash = scene.add.image(cx, cy, bakeWhite(scene)).setDisplaySize(this._w + 8, this._h + 8).setTint(0xfff6d8).setAlpha(0);
    this.root.add([this._vignette, this._flash, this._plate, this._label]);
    this._addPanels();
  }

  /** Adds every wanted panel that is in and not yet drawn. */
  private _addPanels(): void {
    const g = this._geo;
    for (const i of this._need) {
      if (this._panels.has(i) || !panelIn(this._scene, g.wide, i)) continue;
      const p = g.panels[i];
      if (!p) continue;
      const img = this._scene.add.image(g.wide ? p.from : 0, g.wide ? 0 : p.from, SPRITE_KEYS.mapSlice(g.wide, i)).setOrigin(0, 0);
      this._panels.set(i, img);
      this._world.addAt(img, 0);
    }
  }

  /** True when the destination's and the start's panels are in (the flight can show). */
  get ready(): boolean {
    this._addPanels();
    return this._need.slice(0, 2).every((i) => this._panels.has(i));
  }

  /** The flight at `k` (0 to 1) after `dtMs` of real time since the last call. */
  update(k: number, dtMs: number, timeMs: number): void {
    this._addPanels();
    const f = flyAt(k, this._geo, this._a, this._b, this._w, this._h);
    const s = f.scale;
    const cx = (this._screen.left + this._screen.right) / 2;
    const cy = (this._screen.top + this._screen.bottom) / 2;
    this._world.setScale(s).setPosition(cx - f.camX * s, cy - f.camY * s);
    // Panels out of view are not drawn.
    const hw = this._w / 2 / s + 40;
    const hh = this._h / 2 / s + 40;
    const g = this._geo;
    for (const [i, img] of this._panels) {
      const p = g.panels[i];
      if (!p) continue;
      const lo = g.wide ? p.from : p.from;
      const hi = lo + p.len;
      const c = g.wide ? f.camX : f.camY;
      const half = g.wide ? hw : hh;
      img.setVisible(hi >= c - half && lo <= c + half);
    }
    const unit = 1 / s;
    // The dotted trail up to the plane.
    const laid = Math.floor(f.trail * TRAIL_DOTS);
    const dotPx = Math.max(8, this._w * 0.016);
    this._dots.forEach((d, i) => {
      d.setVisible(i < laid && k > 0.03 && k < 0.95);
      if (i >= laid) return;
      const at = this._arc((i + 0.5) / TRAIL_DOTS);
      d.setPosition(at.x, at.y).setDisplaySize(dotPx * unit, dotPx * unit);
    });
    for (const p of this._pins) p.img.setDisplaySize(PIN_PX * unit, PIN_PX * unit);
    const pulse = 1 + 0.12 * Math.sin(timeMs / 140);
    const tgt = Math.min(this._w, this._h) * (0.16 + 0.5 * f.label) * pulse;
    this._target.setDisplaySize(tgt * unit, tgt * unit).setAlpha(0.9 - 0.4 * f.flash);
    // The plane and its shadow, in screen space.
    const px = cx + (f.planeX - f.camX) * s;
    const py = cy + (f.planeY - f.camY) * s;
    this._plane.place(px, py, f.heading, f.bank, f.planeSize * (this._h > this._w ? 1.6 : 1.2), f.planeAlpha, f.altitude, dtMs, f.cruising);
    // Clouds slide past faster than the ground (parallax), wrapped around the screen.
    const mw = this._w * 1.4;
    const mh = this._h * 1.4;
    for (const c of this._clouds) {
      const ox = f.camX * s * c.par * 0.6;
      const oy = f.camY * s * c.par * 0.6;
      const x = (((c.bx * mw - ox) % mw) + mw) % mw - (mw - this._w) / 2 + this._screen.left;
      const y = (((c.by * mh - oy) % mh) + mh) % mh - (mh - this._h) / 2 + this._screen.top;
      c.img.setPosition(x, y).setAlpha(0.8 * f.clouds);
    }
    this._vignette.setAlpha(Math.min(1, f.rush * 1.1));
    this._label.setAlpha(f.label).setScale(this._fitScale * (0.6 + 0.5 * Math.min(1, f.label * 1.6) + 0.1 * Math.sin(f.label * 3)));
    this._flash.setAlpha(f.flash * 0.6);
    this._plate.setAlpha(f.label * 0.7).setScale(this._label.scaleX);
    if (this._quiet) for (const o of [this._label, this._flash, this._plate]) o.setAlpha(0);
    this._landing = { x: cx + (this._b.x - f.camX) * s, y: cy + (this._b.y - f.camY) * s };
  }

  /** Where the place it dives at is on the screen, as of the last update. */
  get landing(): Pt {
    return this._landing;
  }

  private _arc(t: number): Pt {
    return arcAt(this._geo, this._a, this._b, t);
  }

  show(on: boolean): void {
    this.root.setVisible(on);
  }

  destroy(): void {
    this._plane.destroy();
    this.root.destroy();
    dropFlightPanels(this._scene);
  }
}
