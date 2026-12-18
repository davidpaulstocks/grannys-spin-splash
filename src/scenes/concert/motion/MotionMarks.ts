/**
 * What the player sees of the wall's fairground motion, all baked once into textures: a little
 * rail with studs under each slider, a pole behind each bobber, a ring round each orbiter, a belt
 * whose studs scroll under a moving row, a hatch under each pop-up, a faint shadow under them all
 * and a gold chevron ahead of every mover showing which way it is going (the water leads it for
 * you, the chevron says so).
 */

import type Phaser from 'phaser';

import { BAKED_SCALE, addBaked, bakeGraphics, bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import type { Body, SeatMotion } from './motion.types';

const DEPTH_RAIL = -50;
const DEPTH_STUD = -49;
const DEPTH_CHEVRON = 60;
const KEY = {
  bar: 'mv-bar',
  stud: 'mv-stud',
  hatch: 'mv-hatch',
  lead: 'mv-lead',
} as const;
const BAR = { halfW: 40, halfH: 6 };
const STUD_SPACING_PX = 40;
const SHADOW = { dx: 2, dy: 4, alpha: 0.22 };
const RAIL_ALPHA = 0.92;
const HATCH_ALPHA = 0.55;
/** A rail sits just under the instrument's body, this share of its radius below its centre. */
const RAIL_DROP = 0.98;
const CHEVRON_SECONDS = 0.5;
const CHEVRON_GAP_PX = 14;

function bakeAll(scene: Phaser.Scene): void {
  bakeGraphicsRect(scene, KEY.bar, BAR.halfW, BAR.halfH + 2, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillRoundedRect(
      -BAR.halfW,
      -BAR.halfH,
      BAR.halfW * 2,
      BAR.halfH * 2,
      4,
    );
    g.fillStyle(COLOUR.cloud, 1).fillRoundedRect(
      -BAR.halfW + 2,
      -BAR.halfH + 2,
      BAR.halfW * 2 - 4,
      BAR.halfH * 2 - 4,
      3,
    );
    g.fillStyle(COLOUR.sunnyGold, 1).fillRect(-BAR.halfW + 4, -1, BAR.halfW * 2 - 8, 2);
  });
  bakeGraphics(scene, KEY.stud, 6, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, 5);
    g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(0, 0, 3);
  });
  bakeGraphicsRect(scene, KEY.hatch, 50, 14, (g) => {
    g.fillStyle(COLOUR.ink, 1).fillEllipse(0, 0, 100, 28);
    g.fillStyle(0x000000, 0.35).fillEllipse(0, 2, 84, 20);
  });
  bakeGraphics(scene, KEY.lead, 14, (g) => {
    g.fillStyle(COLOUR.sunnyGold, 1).fillTriangle(-9, -10, -9, 10, 10, 0);
    g.lineStyle(3, COLOUR.ink, 1).strokeTriangle(-9, -10, -9, 10, 10, 0);
  });
}

/** An orbit's ring, baked for its own size. */
function ringKey(scene: Phaser.Scene, rx: number, ry: number): string {
  const a = Math.round(rx);
  const b = Math.round(ry);
  const key = `mv-ring-${a}-${b}`;
  bakeGraphicsRect(scene, key, a + 6, b + 6, (g) => {
    g.lineStyle(8, COLOUR.ink, 1).strokeEllipse(0, 0, a * 2, b * 2);
    g.lineStyle(4, COLOUR.cloud, 1).strokeEllipse(0, 0, a * 2, b * 2);
    for (let k = 0; k < 8; k++) {
      const t = (k / 8) * Math.PI * 2;
      g.fillStyle(COLOUR.sunnyGold, 1).fillCircle(Math.cos(t) * a, Math.sin(t) * b, 3);
    }
  });
  return key;
}

export class MotionMarks {
  private _static: Phaser.GameObjects.Image[] = [];
  private _belts: { studs: Phaser.GameObjects.Image[]; left: number; right: number; y: number }[] =
    [];
  private readonly _chevrons: Phaser.GameObjects.Image[] = [];

  constructor(private readonly _scene: Phaser.Scene) {
    bakeAll(_scene);
    _scene.events.once('shutdown', () => this.clear());
  }

  /** Draws the rails of `plan` (one entry a seat) over `homes`; everything drawn before is taken away. */
  build(plan: readonly (SeatMotion | null)[], homes: readonly Body[]): void {
    this.clear();
    const doneBelts = new Set<number>();
    plan.forEach((m, i) => {
      const h = homes[i];
      if (!m || !h) return;
      const footY = h.y + h.r * RAIL_DROP;
      if (m.kind === 'sway') this._bar(h.x - m.rx, h.x + m.rx, footY, false);
      else if (m.kind === 'bob') this._bar(h.y - m.ry, h.y + m.ry, h.x, true);
      else if (m.kind === 'orbit') this._ring(h, m);
      else if (m.kind === 'pop') this._hatch(h);
      else if (m.belt && !doneBelts.has(m.belt.left)) {
        doneBelts.add(m.belt.left);
        this._belt(m.belt.left, m.belt.right, footY);
      }
    });
  }

  /** One frame: the belts' studs scroll with `shift` px, and each mover's chevron points the way it goes. */
  update(
    shifts: ReadonlyMap<number, number>,
    leads: readonly ({ from: { x: number; y: number }; to: { x: number; y: number } } | null)[],
  ): void {
    for (const belt of this._belts) {
      const length = belt.right - belt.left;
      const shift = shifts.get(belt.left) ?? 0;
      belt.studs.forEach((stud, k) => {
        const along = (((k * STUD_SPACING_PX + shift) % length) + length) % length;
        stud.setX(belt.left + along);
      });
    }
    leads.forEach((lead, i) => {
      const chevron = (this._chevrons[i] ??= this._scene.add
        .image(0, 0, KEY.lead)
        .setScale(BAKED_SCALE)
        .setDepth(DEPTH_CHEVRON)
        .setVisible(false));
      if (!lead) {
        chevron.setVisible(false);
        return;
      }
      const dx = lead.to.x - lead.from.x;
      const dy = lead.to.y - lead.from.y;
      const len = Math.hypot(dx, dy);
      if (len < 2) {
        chevron.setVisible(false);
        return;
      }
      chevron
        .setVisible(true)
        .setPosition(
          lead.to.x + (dx / len) * CHEVRON_GAP_PX,
          lead.to.y + (dy / len) * CHEVRON_GAP_PX,
        )
        .setRotation(Math.atan2(dy, dx));
    });
    for (let i = leads.length; i < this._chevrons.length; i++) this._chevrons[i]?.setVisible(false);
  }

  /** Takes the rails away. */
  clear(): void {
    for (const image of this._static) image.destroy();
    for (const belt of this._belts) for (const stud of belt.studs) stud.destroy();
    this._static = [];
    this._belts = [];
  }

  /** The chevron's seconds of lookahead. */
  get lookAheadSeconds(): number {
    return CHEVRON_SECONDS;
  }

  private _add(key: string, x: number, y: number, depth: number): Phaser.GameObjects.Image {
    const image = addBaked(this._scene, key).setPosition(x, y).setDepth(depth);
    this._static.push(image);
    return image;
  }

  /** A bar from `a` to `b` along x at height `at` (or along y at x `at`), with its shadow and studs. */
  private _bar(a: number, b: number, at: number, vertical: boolean, studs = true): void {
    const length = Math.max(8, b - a);
    const mid = (a + b) / 2;
    const place = (image: Phaser.GameObjects.Image, off: number): void => {
      image.setScale((length / (BAR.halfW * 2)) * BAKED_SCALE, BAKED_SCALE);
      image.setPosition(vertical ? at + off : mid + off, vertical ? mid + off : at + off);
      if (vertical) image.setRotation(Math.PI / 2);
    };
    const shadow = this._add(KEY.bar, 0, 0, DEPTH_RAIL - 1)
      .setTint(0x000000)
      .setAlpha(SHADOW.alpha);
    place(shadow, SHADOW.dy);
    const bar = this._add(KEY.bar, 0, 0, DEPTH_RAIL).setAlpha(RAIL_ALPHA);
    place(bar, 0);
    if (!studs) return;
    for (let p = a; p <= b + 0.1; p += Math.max(STUD_SPACING_PX, length / 2)) {
      this._add(KEY.stud, vertical ? at : p, vertical ? p : at, DEPTH_STUD);
    }
  }

  private _ring(h: Body, m: SeatMotion): void {
    const shadow = this._add(
      ringKey(this._scene, m.rx, m.ry),
      h.x + SHADOW.dx,
      h.y + SHADOW.dy,
      DEPTH_RAIL - 1,
    );
    shadow.setTint(0x000000).setAlpha(SHADOW.alpha);
    this._add(ringKey(this._scene, m.rx, m.ry), h.x, h.y, DEPTH_RAIL).setAlpha(RAIL_ALPHA);
  }

  private _hatch(h: Body): void {
    const hatch = this._add(KEY.hatch, h.x, h.y + h.r * 0.55, DEPTH_RAIL).setAlpha(HATCH_ALPHA);
    hatch.setScale(((h.r * 1.5) / 100) * BAKED_SCALE);
  }

  private _belt(left: number, right: number, y: number): void {
    this._bar(left, right, y, false, false);
    const length = right - left;
    const studs: Phaser.GameObjects.Image[] = [];
    for (let k = 0; k * STUD_SPACING_PX < length; k++) {
      const stud = addBaked(this._scene, KEY.stud).setPosition(left, y).setDepth(DEPTH_STUD);
      studs.push(stud);
    }
    this._belts.push({ studs, left, right, y });
  }
}
