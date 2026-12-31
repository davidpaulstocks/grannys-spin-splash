/** What moves in the Car: the road, its hills and the signs that go by in the windscreen, the wheel that turns with the bends, and the little pine that swings from the mirror. Three draws, all behind every body. Scenery: no hit, no aim. */

import { BufferAttribute, BufferGeometry, Mesh, MeshBasicMaterial, type Scene, type Texture } from 'three';

import { seenAt, type Stage } from '../../diorama/dioramaRules';
import { shownAt } from '../../look/life/lifePlace';
import { MID } from '../../project';
import type { AmbientLike } from '../placeStages';
import { bakeGround, bakeOutside, bakeSkyline } from './carBake';
import { cabinOf, type Cabin } from './carGeometry';
import { BANDS } from './carOutside';
import { CABIN, HANGS, PASSING, ROAD, VIEW_BOXES, VIEW_SIZE, type ViewProp } from './car.data';
import { acrossAt, alongAt, bendAt, middleAt, passing, rowAt, swing } from './roadRules';

/** Drawn over the cabin and under every body (nothing here tests depth). */
const BEHIND = 0.1;
const pick = (s: Stage, v: { readonly tall: number; readonly wide: number }): number => (s.tall ? v.tall : v.wide);

/** A sheet of loose quads rewritten every frame. */
class Quads {
  readonly mesh: Mesh;
  private readonly _at: BufferAttribute;
  private readonly _uv: BufferAttribute;
  private _n = 0;

  constructor(
    private readonly _scene: Scene,
    max: number,
    map: Texture,
    order: number,
  ) {
    const g = new BufferGeometry();
    this._at = new BufferAttribute(new Float32Array(max * 12), 3);
    this._uv = new BufferAttribute(new Float32Array(max * 8), 2);
    const index: number[] = [];
    for (let o = 0; o < max * 4; o += 4) index.push(o, o + 1, o + 2, o, o + 2, o + 3);
    g.setAttribute('position', this._at);
    g.setAttribute('uv', this._uv);
    g.setIndex(index);
    // See-through even where the picture is not (the road): what is not would be drawn before the cabin.
    this.mesh = new Mesh(g, new MeshBasicMaterial({ map, transparent: true, depthWrite: false, depthTest: false, side: 2 }));
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = order;
    _scene.add(this.mesh);
  }

  begin(): void {
    this._n = 0;
  }

  /** Four corners (top left, top right, bottom right, bottom left) and the picture's coordinates at each. */
  put(at: readonly number[], z: number, uv: readonly number[]): void {
    const o = this._n++ * 4;
    for (let i = 0; i < 4; i++) {
      this._at.setXYZ(o + i, at[i * 2] ?? 0, at[i * 2 + 1] ?? 0, z);
      this._uv.setXY(o + i, uv[i * 2] ?? 0, uv[i * 2 + 1] ?? 0);
    }
  }

  end(): void {
    this.mesh.geometry.setDrawRange(0, this._n * 6);
    this._at.needsUpdate = true;
    this._uv.needsUpdate = true;
  }

  destroy(): void {
    this._scene.remove(this.mesh);
    const m = this.mesh.material as MeshBasicMaterial;
    m.map?.dispose();
    m.dispose();
    this.mesh.geometry.dispose();
  }
}

/** The box of a thing in the outside's atlas, as shares. */
function part(id: ViewProp): readonly [number, number, number, number] {
  const [x, y, w, h] = VIEW_BOXES[id];
  return [(x + 3) / VIEW_SIZE.w, (y + 3) / VIEW_SIZE.h, (x + w - 3) / VIEW_SIZE.w, (y + h - 3) / VIEW_SIZE.h];
}
const shape = (id: ViewProp): number => VIEW_BOXES[id][2] / VIEW_BOXES[id][3];

/** The open glass in real lengths: its half width, foot, height and skyline. */
interface Glass {
  readonly half: number;
  readonly foot: number;
  readonly h: number;
  readonly sky: number;
  readonly z: number;
}
const glassOf = (c: Cabin): Glass => {
  const h = c.roofY - c.deckY;
  return { half: c.half, foot: c.deckY, h, sky: c.deckY + h * ROAD.horizon, z: c.glassZ };
};

export function carLife(scene: Scene, _sparks: unknown, low: boolean): AmbientLike {
  const k = low ? 0.7 : 1;
  const sky = new Quads(scene, 3, bakeSkyline(k), BEHIND);
  const ground = new Quads(scene, ROAD.rows, bakeGround(), BEHIND + 0.01);
  const things = new Quads(scene, PASSING.length + 9, bakeOutside(k), BEHIND + 0.02);
  let gone = 0;
  let age = 4;
  let turned = 0;
  let angle = 0.12;
  let speed = 0;
  let kick = 0;

  /** The sky, the far hills and the near ones: each slides against the bend, the nearer the faster. */
  const skyline = (g: Glass): void => {
    sky.begin();
    const layer = (band: readonly [number, number], y0: number, y1: number, slide: number): void => {
      // The picture keeps its shape: as many of its widths across as its height asks for.
      const span = (g.half * 2) / ((y1 - y0) * (1024 / ((band[1] - band[0]) * 512)));
      const u = slide - Math.floor(slide);
      sky.put([-g.half, y1, g.half, y1, g.half, y0, -g.half, y0], g.z, [u, band[0], u + span, band[0], u + span, band[1], u, band[1]]);
    };
    layer(BANDS.sky, g.sky, g.foot + g.h, age * 0.002 + turned * 0.02);
    layer(BANDS.far, g.sky - g.h * 0.03, g.sky + g.h * 0.3, turned * 0.05);
    layer(BANDS.near, g.sky - g.h * 0.03, g.sky + g.h * 0.24, turned * 0.13);
    sky.end();
  };

  const road = (g: Glass, bend: number): void => {
    ground.begin();
    const base = Math.floor(gone * ROAD.tile);
    const y = (p: number): number => g.sky - (g.sky - g.foot) * p;
    for (let i = 0; i < ROAD.rows; i++) {
      const p = rowAt(i);
      const q = rowAt(i + 1);
      const v = alongAt(p, gone) - base;
      const w = alongAt(q, gone) - base;
      ground.put(
        [-g.half, y(p), g.half, y(p), g.half, y(q), -g.half, y(q)],
        g.z,
        [acrossAt(-1, p, bend), v, acrossAt(1, p, bend), v, acrossAt(1, q, bend), w, acrossAt(-1, q, bend), w],
      );
    }
    ground.end();
  };

  /** A thing by the road, cut off at the glass's edges. */
  const clipped = (g: Glass, id: ViewProp, x: number, y: number, h: number): void => {
    const w = h * shape(id);
    const [u0, v0, u1, v1] = part(id);
    const l = Math.max(-g.half, x - w / 2);
    const r = Math.min(g.half, x + w / 2);
    const t = Math.min(g.foot + g.h, y + h);
    const b = Math.max(g.foot, y);
    if (r <= l || t <= b) return;
    const u = (px: number): number => u0 + ((px - x + w / 2) / w) * (u1 - u0);
    const v = (py: number): number => v0 + ((y + h - py) / h) * (v1 - v0);
    things.put([l, t, r, t, r, b, l, b], g.z, [u(l), v(t), u(r), v(t), u(r), v(b), u(l), v(b)]);
  };

  /** A thing inside the glass, turned about a point `px`, `py` of its own box (shares from its middle). */
  const hung = (id: ViewProp, x: number, y: number, z: number, h: number, a = 0, py = 0, flip = false): void => {
    const w = h * shape(id);
    const [u0, v0, u1, v1] = part(id);
    const c = Math.cos(a);
    const n = Math.sin(a);
    const at: number[] = [];
    for (const [i, j] of [[-0.5, 0.5], [0.5, 0.5], [0.5, -0.5], [-0.5, -0.5]] as const) {
      const dx = i * w;
      const dy = (j - py) * h;
      at.push(x + dx * c - dy * n, y + dx * n + dy * c);
    }
    const [l, r] = flip ? [u1, u0] : [u0, u1];
    things.put(at, z, [l, v0, r, v0, r, v1, l, v1]);
  };

  const inside = (s: Stage, g: Glass, bend: number): void => {
    const zg = g.z + 4;
    const kg = seenAt(CABIN.glassZ);
    const seen = (v: { readonly tall: number; readonly wide: number }, kz = kg): number => (s.height * pick(s, v)) / kz;
    // The pillars, a little wider at the foot, and the light on the glass.
    const pw = g.half * CABIN.pillar;
    const [u0, v0, u1, v1] = part('pillar');
    for (const d of [-1, 1] as const) {
      const e = d * g.half;
      const [a, b] = d < 0 ? [e, e + pw] : [e - pw, e];
      const lean = pw * 0.7;
      const up = g.foot + g.h;
      things.put(
        d < 0 ? [a, up, b + lean, up, b, g.foot, a, g.foot] : [a - lean, up, b, up, b, g.foot, a, g.foot],
        zg,
        d < 0 ? [u0, v0, u1, v0, u1, v1, u0, v1] : [u1, v0, u0, v0, u0, v1, u1, v1],
      );
    }
    hung('glare', -g.half * 0.25, g.foot + g.h * 0.5, zg, g.h);
    for (const d of [-1, 1] as const) {
      const h = seen(HANGS.visor.h);
      hung('visor', d * HANGS.visor.x * g.half, g.foot + g.h - h / 2, zg, h, 0, 0, d > 0);
    }
    const mh = seen(HANGS.mirror.h);
    const mx = HANGS.mirror.x * g.half;
    const my = g.foot + g.h * HANGS.mirror.y;
    hung('freshener', mx, my, zg, seen(HANGS.freshener.h), angle, 0.5);
    hung('mirror', mx, my, zg, mh);
    // The wheel stands at the dashboard, nearer than the glass.
    const c = cabinOf(s);
    const kw = seenAt(c.dashZ / s.d);
    const wh = seen(HANGS.wheel.h, kw);
    hung('wheel', (HANGS.wheel.x * s.width) / 2 / kw, c.deckY + g.h * HANGS.wheel.y, c.dashZ + 6, wh, -bend * HANGS.wheel.turn);
  };

  return {
    scare(s: Stage, x: number, y: number): void {
      const g = glassOf(cabinOf(s));
      const p = shownAt(s, HANGS.freshener.x * g.half, g.foot + g.h * 0.5, CABIN.glassZ);
      const dx = MID.x + p.x - x;
      if (Math.hypot(dx, MID.y - p.y - y) < HANGS.freshener.near) kick = dx < 0 ? -1 : 1;
    },
    step(s: Stage, dt: number): void {
      const g = glassOf(cabinOf(s));
      const before = bendAt(age);
      age += dt;
      gone += dt * ROAD.speed;
      const bend = bendAt(age);
      turned += bend * dt;
      const pull = dt > 0 ? -((bend - before) / dt) * HANGS.freshener.push : 0;
      [angle, speed] = swing(angle, speed + kick * HANGS.freshener.kick, pull + Math.sin(age * 5.3) * 0.5, dt, HANGS.freshener.spring, HANGS.freshener.drag);
      kick = 0;
      skyline(g);
      road(g, bend);
      things.begin();
      for (const { i, p } of passing(gone)) {
        const o = PASSING[i];
        if (!o) continue;
        const x = (middleAt(p, bend) + o.side * o.off * p) * g.half;
        clipped(g, o.prop, x, g.sky - (g.sky - g.foot) * p, o.h * g.h * p);
      }
      inside(s, g, bend);
      things.end();
    },
    destroy(): void {
      for (const q of [sky, ground, things]) q.destroy();
    },
  };
}
