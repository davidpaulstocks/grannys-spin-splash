/** What the world does when a bomb bursts or a bandleader is freed: droplets that fall to the lawn and glint, a ring of water on the grass, petals and blades of grass flung outward, and a warm light that blooms behind the leap. Bits come from the shared capped pool. */

import { AdditiveBlending, Color, Mesh, MeshBasicMaterial, PlaneGeometry, type Scene } from 'three';

import { MID } from '../../project';
import type { Stage } from '../../diorama/dioramaRules';
import { FREED, PALETTE, SPLASH } from './life.data';
import { glow, ring } from './lifeArt';
import { bloomAt, ringStrength, splashPlan } from './lifeRules';
import { DOT, FLAKE, GLINT, type Sparks } from './Sparks';

const PLANE = new PlaneGeometry(1, 1);
const rand = Math.random;
const pick = <T>(xs: readonly T[]): T => xs[Math.floor(rand() * xs.length)] as T;
const TAU = Math.PI * 2;

interface Ring {
  mesh: Mesh;
  t: number;
  life: number;
  size: number;
  alpha: number;
  on: boolean;
}

export class Juice {
  private readonly _rings: Ring[] = [];
  private readonly _bloom: Mesh;
  private _bloomT = 99;
  private _bloomFrom = { x: 0, y: 0 };
  private _next = 0;

  constructor(
    private readonly _scene: Scene,
    private readonly _sparks: Sparks,
    private readonly _low: boolean,
    /** What a splash throws up from the ground. */
    private readonly _bits: readonly number[] = PALETTE.grass,
  ) {
    const t = ring();
    for (let i = 0; i < (_low ? SPLASH.ring.poolLow : SPLASH.ring.pool); i++) {
      const m = new MeshBasicMaterial({
        map: t,
        transparent: true,
        depthWrite: false,
        opacity: 0,
        color: PALETTE.water,
      });
      const mesh = new Mesh(PLANE, m);
      mesh.rotation.x = -Math.PI / 2;
      mesh.renderOrder = 4;
      mesh.visible = false;
      mesh.frustumCulled = false;
      _scene.add(mesh);
      this._rings.push({ mesh, t: 0, life: 1, size: 1, alpha: 0, on: false });
    }
    const bm = new MeshBasicMaterial({
      map: glow(),
      transparent: true,
      depthWrite: false,
      opacity: 0,
      color: new Color(PALETTE.bloom),
      blending: AdditiveBlending,
    });
    this._bloom = new Mesh(PLANE, bm);
    this._bloom.renderOrder = 3;
    this._bloom.visible = false;
    this._bloom.frustumCulled = false;
    _scene.add(this._bloom);
  }

  /** A ring of water on the lawn at world (x, z). */
  ring(s: Stage, x: number, z: number, size: number, alpha: number): void {
    const r = this._rings[this._next] as Ring;
    this._next = (this._next + 1) % this._rings.length;
    Object.assign(r, { t: 0, life: SPLASH.ring.lifeS, size, alpha, on: true });
    r.mesh.position.set(x, s.floorY + 1.5, z);
    r.mesh.visible = true;
  }

  /** A bomb burst at logic (x, y). */
  splash(s: Stage, x: number, y: number, chain: number, size: number): void {
    const plan = splashPlan(chain, this._low);
    const wx = x - MID.x;
    const wy = MID.y - y;
    const up = wy - s.floorY;
    const k = plan.scale * Math.min(1.4, Math.max(0.8, size));
    for (let i = 0; i < plan.drops; i++) {
      const a = rand() * TAU;
      const v = (110 + rand() * 260) * k;
      this._sparks.emit({
        x: wx,
        y: wy,
        z: (rand() - 0.5) * 40,
        vx: Math.cos(a) * v,
        vy: Math.abs(Math.sin(a)) * v * 0.9 + 80,
        vz: (rand() - 0.5) * 120,
        g: SPLASH.gravity,
        life: 1.6,
        rgb: PALETTE.water,
        s0: (4 + rand() * 4) * (plan.big ? 1.2 : 1),
        s1: 2,
        shape: DOT,
        floor: s.floorY + 1,
      });
    }
    for (let i = 0; i < plan.petals; i++) {
      const a = rand() * TAU;
      const v = 90 + rand() * 210;
      this._sparks.emit({
        x: wx,
        y: wy,
        z: (rand() - 0.5) * 30,
        vx: Math.cos(a) * v,
        vy: Math.abs(Math.sin(a)) * v * 0.7 + 60,
        vz: 0,
        g: 240,
        life: 1.4 + rand() * 0.8,
        rgb: pick(PALETTE.petals),
        s0: 6 + rand() * 4,
        s1: 5,
        shape: FLAKE,
        flutter: 55,
        floor: s.floorY + 1,
      });
    }
    const strength = ringStrength(Math.max(0, up), s.height);
    if (strength > 0.05) {
      this.ring(s, wx, 0, SPLASH.ring.px * k, SPLASH.ring.alpha * strength);
      for (let i = 0; i < plan.grass; i++) {
        const a = rand() * TAU;
        this._sparks.emit({
          x: wx + (rand() - 0.5) * 30,
          y: s.floorY + 2,
          z: (rand() - 0.5) * 24,
          vx: Math.cos(a) * (60 + rand() * 120) * k,
          vy: 140 + rand() * 200,
          vz: 0,
          g: 780,
          life: 0.9,
          rgb: pick(this._bits),
          s0: 5,
          s1: 4,
          shape: FLAKE,
          flutter: 20,
          floor: s.floorY + 1,
        });
      }
    }
  }

  /** A droplet landed on the lawn at world (x, z): a tiny ring, and now and then a glint that lingers. */
  landed(s: Stage, x: number, z: number): void {
    if (rand() < SPLASH.glintShare) {
      this._sparks.emit({
        x,
        y: s.floorY + 3,
        z,
        life: SPLASH.glintS[0] + rand() * (SPLASH.glintS[1] - SPLASH.glintS[0]),
        rgb: PALETTE.glint,
        s0: 9,
        s1: 5,
        shape: GLINT,
      });
    }
    if (rand() < 0.3 && !this._low) this.ring(s, x, z, 20 + rand() * 12, 0.3);
  }

  /** A bandleader burst free at logic (x, y): petals and gold sparkles, and a warm light behind the leap. */
  freed(x: number, y: number): void {
    const wx = x - MID.x;
    const wy = MID.y - y;
    const low = this._low;
    for (let i = 0; i < (low ? FREED.petalsLow : FREED.petals); i++) {
      const a = rand() * TAU;
      const v = 120 + rand() * 340;
      this._sparks.emit({
        x: wx,
        y: wy,
        z: -20 + rand() * 40,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v * 0.8 + 140,
        vz: 0,
        g: 200,
        life: 1.8 + rand() * 1.1,
        rgb: pick(PALETTE.petals),
        s0: 8 + rand() * 5,
        s1: 7,
        shape: FLAKE,
        flutter: 70,
        floor: -1e9,
      });
    }
    for (let i = 0; i < (low ? FREED.sparklesLow : FREED.sparkles); i++) {
      const a = rand() * TAU;
      const v = 100 + rand() * 300;
      this._sparks.emit({
        x: wx,
        y: wy,
        z: 10,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        vz: 0,
        g: 120,
        life: 1.2 + rand() * 1.2,
        rgb: PALETTE.gold,
        s0: 14 + rand() * 8,
        s1: 6,
        shape: GLINT,
        floor: -1e9,
      });
    }
    this._bloomT = 0;
    this._bloomFrom = { x: wx, y: wy };
  }

  step(s: Stage, dt: number): void {
    for (const r of this._rings) {
      if (!r.on) continue;
      r.t += dt;
      const k = r.t / r.life;
      if (k >= 1) {
        r.on = false;
        r.mesh.visible = false;
        continue;
      }
      const e = 1 - (1 - k) * (1 - k);
      const sz = r.size * (0.25 + 0.75 * e);
      r.mesh.scale.set(sz, sz, 1);
      (r.mesh.material as MeshBasicMaterial).opacity = r.alpha * (1 - k);
    }
    this._bloomT += dt;
    const m = this._bloom.material as MeshBasicMaterial;
    const v = bloomAt(this._bloomT, FREED.bloomS);
    this._bloom.visible = v > 0;
    if (v > 0) {
      const g = Math.min(1, this._bloomT / FREED.glideS);
      const e = 1 - (1 - g) * (1 - g);
      this._bloom.position.set(
        this._bloomFrom.x * (1 - e),
        this._bloomFrom.y * (1 - e) + s.height * 0.04 * e,
        -40,
      );
      const sz = FREED.bloomPx * (0.7 + 0.3 * e);
      this._bloom.scale.set(sz, sz, 1);
      m.opacity = FREED.bloomAlpha * v;
    }
  }

  destroy(): void {
    for (const r of this._rings) {
      this._scene.remove(r.mesh);
      (r.mesh.material as MeshBasicMaterial).dispose();
    }
    this._scene.remove(this._bloom);
    (this._bloom.material as MeshBasicMaterial).dispose();
  }
}
