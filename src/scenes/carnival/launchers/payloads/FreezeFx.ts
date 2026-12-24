/**
 * A freeze on screen (phase 3; rules in `freeze.ts`, the creature's hold in `creatureHold.ts`): where its
 * shot lands every plain creature in its reach is frozen for `FREEZE.seconds` under an ice cube with a
 * surprised little mark (its own motion held still: `CarnivalTarget` reads `isFrozen`; the one it hit
 * on the way is not frozen, it was splashed); the next hit
 * shatters one (`freezeShatter.ts`) and its shards fly to its neighbours; untouched, the ice melts. Never
 * a boss, a prop or the singer. Baked cubes and shards in capped pools, half on a slow phone.
 */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../../../config';
import { BAKED_SCALE } from '../../../../utils/bake';
import type { Bolt, Hittable } from '../../controls/fire.types';
import { holdable } from './areaHit';
import { clearHolds, isFrozen, setFrozen } from './creatureHold';
import { freezeTakes } from './freeze';
import { shatterHooks } from './freezeShatter';
import { FREEZE } from './payload4.data';
import { playPaySound } from './paySound';
import { P3_ART, P3_SIZE, bakePhase3Art } from './phase3Art';

const DEPTH = 12;
const SHARD_DEPTH = 46;
/** A cube is this much bigger than the creature's hit circle; it melts over its last this-many s. */
const CUBE_PER_R = 1.15;
const MELT_S = 0.3;
/** A shard flies this long, s, spinning this fast, rad/s. */
const SHARD_S = 0.28;
const SHARD_SPIN = 14;

interface Cube {
  img: Phaser.GameObjects.Image;
  ref: object | null;
  id: number;
  left: number;
}

interface Shard {
  img: Phaser.GameObjects.Image;
  t: number;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export class FreezeFx {
  private readonly _cubes: Cube[];
  private readonly _shards: Shard[];

  constructor(scene: Phaser.Scene) {
    bakePhase3Art(scene);
    const add = (key: string, depth: number): Phaser.GameObjects.Image =>
      scene.add.image(0, 0, key).setDepth(depth).setVisible(false);
    const cubes = LOW_POWER ? Math.ceil(FREEZE.cubes / 2) : FREEZE.cubes;
    this._cubes = Array.from({ length: cubes }, () => ({
      img: add(P3_ART.cube, DEPTH),
      ref: null,
      id: -1,
      left: 0,
    }));
    const shards = LOW_POWER ? Math.ceil(FREEZE.shards / 2) : FREEZE.shards;
    this._shards = Array.from({ length: shards }, () => ({
      img: add(P3_ART.shard, SHARD_DEPTH),
      t: 0,
      x0: 0,
      y0: 0,
      x1: 0,
      y1: 0,
    }));
    shatterHooks.onShatter = (x, y, to) => this._burst(x, y, to);
    // A new scene starts with no creature held (an old one's are gone with it).
    clearHolds();
  }

  /** A freeze shot `b` landed at (x, y): every plain creature in its reach is frozen under ice. */
  freezeAt(b: Bolt, x: number, y: number, things: readonly Hittable[]): void {
    const load = b.landing;
    if (!load || load.kind !== 'freeze') return;
    b.landing = null;
    const can = things.filter((h) => holdable(h) && !b.hits.has(h.id));
    for (const h of freezeTakes(can, x, y, load.r)) {
      const ref = h.ref as object | null;
      if (!ref) continue;
      const cube = this._cubes.find((q) => q.ref === ref) ?? this._cubes.find((q) => !q.ref);
      if (!cube) break;
      setFrozen(ref, true);
      Object.assign(cube, { ref, id: h.id, left: load.s });
      cube.img
        .setScale((BAKED_SCALE * h.r * CUBE_PER_R) / P3_SIZE.cubeR)
        .setAlpha(1)
        .setVisible(true);
    }
    playPaySound('freezeCrackle', x);
  }

  /** One frame: cubes follow their creature and melt; shards fly. `dt` seconds. */
  update(dt: number, things: readonly Hittable[]): void {
    for (const c of this._cubes) {
      if (!c.ref) continue;
      const h = things.find((q) => q.id === c.id);
      c.left -= dt;
      // Gone (popped, or shattered by a hit), or melted: the ice goes.
      if (!h || !isFrozen(c.ref) || c.left <= 0) {
        this._melt(c);
        continue;
      }
      c.img.setPosition(h.x, h.y).setAlpha(Math.min(1, c.left / MELT_S));
    }
    for (const s of this._shards) {
      if (s.t <= 0) continue;
      s.t -= dt;
      const k = 1 - Math.max(0, s.t) / SHARD_S;
      s.img
        .setPosition(s.x0 + (s.x1 - s.x0) * k, s.y0 + (s.y1 - s.y0) * k)
        .setRotation(s.img.rotation + SHARD_SPIN * dt)
        .setAlpha(1 - k * 0.5)
        .setVisible(s.t > 0);
    }
  }

  private _burst(x: number, y: number, to: readonly Hittable[]): void {
    playPaySound('iceShatter', x);
    // Shards to each neighbour, and a few out round it even with none near.
    const aims = to.length > 0 ? to.map((h) => ({ x: h.x, y: h.y })) : [];
    for (let i = aims.length; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      aims.push({
        x: x + Math.cos(a) * FREEZE.shardPx * 0.6,
        y: y + Math.sin(a) * FREEZE.shardPx * 0.6,
      });
    }
    for (const p of aims) {
      const s = this._shards.find((q) => q.t <= 0);
      if (!s) break;
      Object.assign(s, { t: SHARD_S, x0: x, y0: y, x1: p.x, y1: p.y });
      s.img.setScale(BAKED_SCALE).setPosition(x, y).setVisible(true);
    }
  }

  private _melt(c: Cube): void {
    if (c.ref) setFrozen(c.ref, false);
    c.ref = null;
    c.id = -1;
    c.img.setVisible(false);
  }

  clear(): void {
    for (const c of this._cubes) this._melt(c);
    for (const s of this._shards) {
      s.t = 0;
      s.img.setVisible(false);
    }
    clearHolds();
  }

  destroy(): void {
    if (shatterHooks.onShatter) shatterHooks.onShatter = null;
    this.clear();
    for (const c of this._cubes) c.img.destroy();
    for (const s of this._shards) s.img.destroy();
  }
}
