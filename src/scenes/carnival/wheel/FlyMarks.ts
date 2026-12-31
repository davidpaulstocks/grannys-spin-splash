/**
 * What is written on the map for the flight: the whole dotted route from the world just freed to the one
 * landed on (its flown part turns pink behind the jet), a green tick on every world freed, a small gold
 * light on every world still to come, and on the destination a pulsing gold ring under a plate with its
 * picture and its name, there from the first look and growing all the way in. Marks live in the map's own
 * container and keep their size on the screen; the plate is in screen space above everything.
 */

import type Phaser from 'phaser';

import { bakeGraphics } from '../../../utils/bake';
import { worldThumbKey } from '../../../entities/world/worldBackgrounds';
import { COLOUR, COLOUR_HEX } from '../../../utils/colour';
import { textStyle } from '../../../utils/typography';
import { FLY_LAND, arcAt, flyAt, placePx, type FlyFrame, type MapGeo, type Pt } from './flyRules';
import type { Screen } from './upliftRules';
import { bakePlateKey, bakeTarget } from './upliftArt';
import { worldLabel } from './WheelDeck';
import { bakeDot, bakeGlow } from './wheelArt';

/** Screen sizes, logical px. */
const FREED_PX = 40;
const AHEAD_PX = 22;
const DOT_PX = 15;
const DOT_GAP_PX = 27;
const DOTS = { least: 7, most: 44 } as const;
/** The plate: its picture's width as a share of the screen's short side at first and as the jet arrives. */
const PLATE = {
  from: 0.29,
  to: 0.44,
  picture: 330,
  pad: 12,
  name: 54,
  ring: 0.6,
  edge: 12,
} as const;

/** A green disc with a white tick: a world the player has freed. */
function bakeFreed(scene: Phaser.Scene): string {
  const k = 'fly-freed';
  bakeGraphics(scene, k, 24, (g) => {
    g.fillStyle(COLOUR.ink, 1);
    g.fillCircle(0, 0, 23);
    g.fillStyle(0xffffff, 1);
    g.fillCircle(0, 0, 20);
    g.fillStyle(0x35b86b, 1);
    g.fillCircle(0, 0, 17);
    g.lineStyle(6, 0xffffff, 1);
    g.beginPath();
    g.moveTo(-8.5, 0.5);
    g.lineTo(-2.5, 7);
    g.lineTo(9, -6.5);
    g.strokePath();
  });
  return k;
}

export class FlyMarks {
  /** The destination's plate, for the caller to lay over the jet. */
  readonly plate: Phaser.GameObjects.Container;
  private readonly _marks: { readonly img: Phaser.GameObjects.Image; readonly px: number }[] = [];
  private readonly _route: Phaser.GameObjects.Image[] = [];
  private readonly _flown: Phaser.GameObjects.Image[] = [];
  private readonly _glow: Phaser.GameObjects.Image;
  private readonly _ring: Phaser.GameObjects.Image;
  private readonly _plateW: number;
  private readonly _plateH: number;
  private readonly _short: number;
  /** The plate stands under its place: chosen once, for the side with the more room over the whole flight, so it never jumps across. */
  private readonly _below: boolean;

  constructor(
    scene: Phaser.Scene,
    world: Phaser.GameObjects.Container,
    g: MapGeo,
    a: Pt,
    b: Pt,
    toId: string,
    freed: ReadonlySet<string>,
    private readonly _screen: Screen,
    /** Screen px to a map px in the look at the whole route. */
    overScale: number,
  ) {
    this._short = Math.min(_screen.right - _screen.left, _screen.bottom - _screen.top);
    for (const p of g.places) {
      if (p.id === toId) continue;
      const at = placePx(g, p.id) as Pt;
      const done = freed.has(p.id);
      const img = scene.add.image(
        at.x,
        at.y,
        done ? bakeFreed(scene) : bakeDot(scene, 11, COLOUR.sunnyGold),
      );
      this._marks.push({ img, px: done ? FREED_PX : AHEAD_PX });
    }
    // The green ticks lie over the gold lights.
    this._marks.sort((m, n) => m.px - n.px);
    this._glow = scene.add.image(b.x, b.y, bakeGlow(scene, 90));
    this._ring = scene.add.image(b.x, b.y, bakeTarget(scene));
    world.add(this._glow);
    world.add(this._marks.map((m) => m.img));
    const len = Math.hypot(b.x - a.x, b.y - a.y) * overScale;
    const n = Math.min(DOTS.most, Math.max(DOTS.least, Math.round(len / DOT_GAP_PX)));
    for (let i = 0; i < n; i++) {
      const at = arcAt(g, a, b, (i + 0.5) / n);
      const dot = (colour: number): Phaser.GameObjects.Image =>
        scene.add.image(at.x, at.y, bakeDot(scene, 9, colour)).setVisible(false);
      this._route.push(dot(0xffffff));
      this._flown.push(dot(COLOUR.grannyPink));
    }
    world.add([...this._route, ...this._flown, this._ring]);

    // The plate: the world's picture in a gold frame over its name.
    const s = PLATE.picture;
    const name = scene.add
      .text(0, 0, worldLabel(toId), {
        ...textStyle('displayXL', COLOUR_HEX.ink, COLOUR_HEX.ink),
        fontSize: `${PLATE.name}px`,
      })
      .setOrigin(0.5);
    const key = worldThumbKey(scene, toId);
    const pic = key ? scene.add.image(0, 0, key) : null;
    pic?.setScale(s / pic.width);
    const picH = pic?.displayHeight ?? 0;
    const w = Math.max(name.width, pic ? s : 0) + PLATE.pad * 2.6;
    const h = (pic ? picH + PLATE.pad * 0.6 : 0) + name.height + PLATE.pad * 1.4;
    this._plateW = w;
    this._plateH = h;
    this.plate = scene.add.container(0, 0);
    const back = scene.add
      .image(0, 0, bakePlateKey(scene, w, h, true))
      .setDisplaySize(w + 6, h + 6);
    this.plate.add(back);
    if (pic) this.plate.add(pic.setPosition(0, -h / 2 + PLATE.pad + picH / 2));
    this.plate.add(name.setPosition(0, h / 2 - PLATE.pad * 0.5 - name.height / 2));

    const w0 = _screen.right - _screen.left;
    const h0 = _screen.bottom - _screen.top;
    // The least room over and under the place, from the look to the dive, less what the plate takes.
    let over = Infinity;
    let under = Infinity;
    for (let k = 0.1; k < FLY_LAND; k += 0.06) {
      const f = flyAt(k, g, a, b, w0, h0);
      const y = (b.y - f.camY) * f.scale;
      const takes = 2 * this._plateHalf(f.grow) + this._ringPx(f.grow) * PLATE.ring;
      over = Math.min(over, h0 / 2 + y - takes);
      under = Math.min(under, h0 / 2 - y - takes);
    }
    // The jet comes at it from the start's side: with room on both, the plate stands on the other one.
    this._below = over >= 0 && under >= 0 ? b.y > a.y + this._short * 0.1 : under > over;
  }

  /** `at` is where the destination is on the screen. */
  update(f: FlyFrame, at: Pt, timeMs: number): void {
    const unit = 1 / f.scale;
    for (const m of this._marks) m.img.setDisplaySize(m.px * unit, m.px * unit);
    const n = this._route.length;
    const laid = f.route * n;
    const flown = f.trail * n;
    for (let i = 0; i < n; i++) {
      // Each dot pops a little as it is laid.
      const pop = Math.min(1, Math.max(0, laid - i));
      const px = DOT_PX * (pop < 1 ? 1.5 * pop : 1) * unit;
      const pink = i < flown - 0.5;
      this._route[i]?.setVisible(pop > 0 && !pink).setDisplaySize(px, px);
      this._flown[i]?.setVisible(pink).setDisplaySize(px * 1.15, px * 1.15);
    }
    const pulse = 0.5 + 0.5 * Math.sin(timeMs / 110);
    const ring = this._ringPx(f.grow) * (1 + 0.14 * pulse);
    this._ring.setDisplaySize(ring * unit, ring * unit).setAlpha(f.plate);
    this._glow
      .setDisplaySize(ring * 2.4 * unit, ring * 2.4 * unit)
      .setAlpha((0.7 + 0.3 * pulse) * f.plate);
    this._placePlate(f, at);
  }

  /** The ring across, and half the plate's height with its margin, screen px. */
  private _ringPx(grow: number): number {
    return this._short * (0.11 + 0.1 * grow);
  }

  private _plateScale(grow: number): number {
    return (this._short * (PLATE.from + (PLATE.to - PLATE.from) * grow)) / PLATE.picture;
  }

  private _plateHalf(grow: number): number {
    return (this._plateH * this._plateScale(grow)) / 2 + PLATE.edge;
  }

  private _placePlate(f: FlyFrame, at: Pt): void {
    const s = this._plateScale(f.grow);
    const hw = (this._plateW * s) / 2 + PLATE.edge;
    const hh = this._plateHalf(f.grow);
    const sc = this._screen;
    const off = this._ringPx(f.grow) * PLATE.ring + hh;
    const y = this._below ? at.y + off : at.y - off;
    const keep = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
    this.plate
      .setPosition(keep(at.x, sc.left + hw, sc.right - hw), keep(y, sc.top + hh, sc.bottom - hh))
      .setScale(s * (f.plate < 1 ? 0.5 + 0.5 * f.plate : 1))
      .setAlpha(Math.min(1, f.plate * 1.5))
      .setVisible(f.plate > 0.01);
  }
}
