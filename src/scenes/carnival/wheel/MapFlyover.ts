/**
 * The aeroplane's fly-over of the game's painted map (the wheel's second half), in three parts: a look at
 * the whole hop from high up (every world freed ticked, the dotted route laid, the destination's picture
 * and name standing over it), the jet flying that route while the camera closes in with it, and the dive
 * on the landed place. The map's own painted panels are drawn as pictures (the tall map upright, the wide
 * one sideways), only those the look takes in; a panel that has not arrived is plain colour until it does.
 * `ready` says whether the start and the destination are in, so the caller can fall back to the paper
 * board instead of waiting. The marks and the plate are `FlyMarks`, the rules `flyRules`.
 */

import Phaser from 'phaser';

import { LOW_POWER } from '../../../config';
import { dropFlightPanels, geoFor, neededPanels, panelIn } from './flyPanels';
import { SPRITE_KEYS } from '../../../assets/keys';
import { FlyBackdrop } from './flyBackdrop';
import { FlyMarks } from './FlyMarks';
import { flyAt, overviewOf, placePx, type MapGeo, type Pt } from './flyRules';
import { FlyPlane } from './FlyPlane';
import { bakeCloud, bakeVignette, bakeWhite } from './upliftArt';
import type { Screen } from './upliftRules';

/** The ground beyond the painting before its colours are in. */
const GROUND = 0x7cc24a;
/** A few thin clouds, for speed; never enough to hide the ground. */
const CLOUDS = LOW_POWER ? 2 : 4;
const CLOUD_ALPHA = 0.35;
/** The jet's length as a share of the screen's short side. */
const JET_LENGTH = 0.2;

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
  private readonly _backdrop: FlyBackdrop;
  private readonly _marks: FlyMarks;
  /** How many things lie under the panels in the map's container. */
  private readonly _under: number;
  private readonly _plane: FlyPlane;
  private readonly _clouds: Cloud[] = [];
  private readonly _vignette: Phaser.GameObjects.Image;
  private readonly _flash: Phaser.GameObjects.Image;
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
    /** The reveal's flight: the sequence has had its one flash, so none here. */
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
    const back = scene.add.image(cx, cy, bakeWhite(scene)).setDisplaySize(this._w + 8, this._h + 8).setTint(GROUND);
    this.root.add(back);
    this._world = scene.add.container(0, 0);
    this.root.add(this._world);
    this._backdrop = new FlyBackdrop(scene, this._world, g);
    this._under = this._world.length;
    const over = overviewOf(g, this._a, this._b, this._w, this._h).scale;
    this._marks = new FlyMarks(scene, this._world, g, this._a, this._b, toId, done, _screen, over);
    this._plane = new FlyPlane(scene, Math.min(this._w, this._h) * JET_LENGTH);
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
    this._flash = scene.add.image(cx, cy, bakeWhite(scene)).setDisplaySize(this._w + 8, this._h + 8).setTint(0xfff6d8).setAlpha(0);
    this.root.add([this._vignette, this._marks.plate, this._flash]);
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
      this._world.addAt(img, this._under);
      this._backdrop.take(i);
    }
  }

  /** One hidden frame at `timeMs` before the flight: what has arrived is made ready, a little at a time. */
  warm(timeMs: number): void {
    this._addPanels();
    this._backdrop.step(timeMs);
  }

  /** True when the destination's and the start's panels are in (the flight can show). */
  get ready(): boolean {
    this._addPanels();
    return this._need.slice(0, 2).every((i) => this._panels.has(i));
  }

  /** The flight at `k` (0 to 1) after `dtMs` of real time since the last call. */
  update(k: number, dtMs: number, timeMs: number): void {
    this.warm(timeMs);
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
    this._backdrop.update(1 / s);
    this._landing = { x: cx + (this._b.x - f.camX) * s, y: cy + (this._b.y - f.camY) * s };
    this._marks.update(f, this._landing, timeMs);
    // The plane and its shadow, in screen space.
    const px = cx + (f.planeX - f.camX) * s;
    const py = cy + (f.planeY - f.camY) * s;
    this._plane.place(px, py, f.heading, f.bank, f.planeSize, f.planeAlpha, f.altitude, dtMs, f.cruising);
    // Clouds slide past faster than the ground (parallax), wrapped around the screen.
    const mw = this._w * 1.4;
    const mh = this._h * 1.4;
    for (const c of this._clouds) {
      const ox = f.camX * s * c.par * 0.6;
      const oy = f.camY * s * c.par * 0.6;
      const x = (((c.bx * mw - ox) % mw) + mw) % mw - (mw - this._w) / 2 + this._screen.left;
      const y = (((c.by * mh - oy) % mh) + mh) % mh - (mh - this._h) / 2 + this._screen.top;
      c.img.setPosition(x, y).setAlpha(CLOUD_ALPHA * f.clouds);
    }
    this._vignette.setAlpha(f.rush);
    this._flash.setAlpha(this._quiet ? 0 : f.flash * 0.6);
  }

  /** Where the place it dives at is on the screen, as of the last update. */
  get landing(): Pt {
    return this._landing;
  }

  show(on: boolean): void {
    this.root.setVisible(on);
  }

  destroy(): void {
    this._plane.destroy();
    this.root.destroy();
    this._backdrop.destroy();
    dropFlightPanels(this._scene);
  }
}
