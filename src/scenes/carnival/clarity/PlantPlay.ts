/** Leaves answer the bomb: the bush and the tree shake as it goes by or comes down, wear away under it, and a tuft of grass or petals flies from the lawn and the beds. */

import type Phaser from 'phaser';

import { coverBoard, CoverState } from '../../../r3d/diorama/cover/CoverState';
import { MID } from '../../../r3d/project';
import { groundBits } from '../../../r3d/worlds/groundBits.data';
import { lightFx } from '../../../systems/lightFx';
import { BAKED_SCALE, bakeGraphics } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { view } from '../../../utils/view';
import type { Lawn } from '../depthfire/depthFireRules';
import { LEAVES } from './clarity.data';
import { clear } from './clarityFlag';
import type { Incoming, Landed } from './flightWatch';
import { inBed, landForce, leafShare } from './leafRules';

const BLADE = 'clarity_blade';
const GREENS = [0x5fa866, 0x7cc07a, 0x4c9560];
const PETALS = [COLOUR.heatOrange, COLOUR.grannyPink, COLOUR.sunnyGold];
/** Over the lawn and the cover, under the bombs. */
const DEPTH = 9.2;
const GRAVITY = 900;

interface Bit {
  readonly img: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  spin: number;
  ms: number;
}

export class PlantPlay {
  private readonly _bits: Bit[] = [];
  private readonly _shaken = new Map<string, number>();
  private _wave = -1;
  private _now = 0;

  /** What flies from the ground of a place with no lawn. */
  private readonly _ground: readonly number[] | undefined;

  constructor(scene: Phaser.Scene, place = '') {
    this._ground = groundBits(place);
    coverBoard.state = clear('coverbreak') ? new CoverState() : null;
    if (!clear('leaves')) return;
    bakeGraphics(scene, BLADE, 9, (g) => {
      g.fillStyle(0xffffff).lineStyle(2, COLOUR.ink);
      g.fillEllipse(0, 0, 14, 6).strokeEllipse(0, 0, 14, 6);
    });
    for (let i = 0; i < LEAVES.pool; i++)
      this._bits.push({
        img: scene.add.image(0, 0, BLADE).setDepth(DEPTH).setVisible(false),
        vx: 0,
        vy: 0,
        spin: 0,
        ms: 0,
      });
  }

  /** `wave`: which one is being played (its change is when they grow back). `lawn`: where the grass is. */
  step(
    dtMs: number,
    wave: number,
    coming: readonly Incoming[],
    landed: readonly Landed[],
    lawn: Lawn | null,
  ): void {
    this._now += dtMs;
    const worn = coverBoard.state;
    if (wave !== this._wave) {
      this._wave = wave;
      if (worn?.regrow()) for (const c of coverBoard.covers) this._shake(c.id, 0.45);
    }
    worn?.step(dtMs);
    if (clear('leaves')) for (const c of coming) this._passing(c);
    for (const l of landed) this._down(l, lawn);
    this._fly(dtMs);
  }

  private _shake(id: (typeof coverBoard.covers)[number]['id'], force: number): void {
    if (!clear('leaves')) return;
    if (this._now - (this._shaken.get(id) ?? -Infinity) < LEAVES.againMs) return;
    this._shaken.set(id, this._now);
    coverBoard.flats?.rustle(id, force);
  }

  private _passing(b: Incoming): void {
    for (const c of coverBoard.covers)
      if (leafShare(c, b.x - MID.x, b.drawnY - MID.y) <= 1) this._shake(c.id, LEAVES.pass);
  }

  private _down(l: Landed, lawn: Lawn | null): void {
    let inCover = false;
    for (const c of coverBoard.covers) {
      const force = landForce(c, l.x - MID.x, l.y - MID.y);
      if (force <= 0) continue;
      const full = force >= LEAVES.inside;
      inCover ||= full;
      const lost = full && !!coverBoard.state?.soak(c.id);
      // Losing a part is the biggest shake of all, whatever has just shaken it.
      if (lost) this._shaken.delete(c.id);
      this._shake(c.id, lost ? 1.8 : force);
    }
    if (inCover || !clear('leaves')) return;
    const bed = inBed(
      (l.x - view.left) / view.width,
      (l.y - view.top) / view.height,
      view.portrait,
    );
    const grass = !!lawn && l.y >= lawn.footY;
    if (this._ground) {
      if (grass) this._tuft(l.x, l.y, this._ground);
    } else if (bed || grass) this._tuft(l.x, l.y, bed ? [...GREENS, ...PETALS] : GREENS);
  }

  private _tuft(x: number, y: number, tints: readonly number[]): void {
    let n: number = lightFx() ? LEAVES.tuftsLight : LEAVES.tufts;
    for (const b of this._bits) {
      if (n <= 0) return;
      if (b.ms > 0) continue;
      n--;
      const a = -Math.PI * (0.18 + 0.64 * Math.random());
      const v = 170 + Math.random() * 190;
      Object.assign(b, {
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        spin: (Math.random() - 0.5) * 16,
        ms: LEAVES.lifeMs * (0.7 + 0.3 * Math.random()),
      });
      b.img
        .setPosition(x, y)
        .setScale(BAKED_SCALE * (0.8 + Math.random() * 0.7))
        .setTint(tints[Math.floor(Math.random() * tints.length)] ?? 0xffffff);
    }
  }

  private _fly(dtMs: number): void {
    const s = Math.min(dtMs, 50) / 1000;
    for (const b of this._bits) {
      if (b.ms <= 0) continue;
      b.ms -= dtMs;
      b.vy += GRAVITY * s;
      b.img.x += b.vx * s;
      b.img.y += b.vy * s;
      b.img.rotation += b.spin * s;
      b.img.setVisible(b.ms > 0).setAlpha(Math.min(1, b.ms / 200));
    }
  }

  destroy(): void {
    coverBoard.state = null;
    for (const b of this._bits) b.img.destroy();
  }
}
