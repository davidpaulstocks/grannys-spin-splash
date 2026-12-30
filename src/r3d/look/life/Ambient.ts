/** The Garden's quiet life: butterflies, a ladybird, two sparrows on the fence, a bee, a sprinkler with its rainbow and drifting seeds. All small, all behind the play plane, none shaped or sized like a creature. */

import { type Mesh, type MeshBasicMaterial, type Scene } from 'three';

import { MID } from '../../project';
import { fenceOf, type Stage } from '../../diorama/dioramaRules';
import { AMBIENT } from './life.data';
import { bee, bird, butterfly, ladybird } from './lifeArt';
import { Drift } from './Drift';
import { sprite } from './lifeSprite';
import { atSeen, onLawn, shownAt } from './lifePlace';
import { figureEight, flap, flight, hop, stepBird, type Bird } from './lifeRules';
import { gangFor } from '../../../scenes/carnival/gang/gangSwitch';
import { SleepingCat } from './SleepingCat';
import type { Sparks } from './Sparks';
import { stagePlace } from '../../worlds/stagePlace';

const TAU = Math.PI * 2;

interface Fly {
  readonly mesh: Mesh;
  readonly aspect: number;
  readonly phase: number;
  readonly period: number;
  readonly hz: number;
  readonly cx: number;
  readonly cy: number;
  readonly ax: number;
  readonly ay: number;
  readonly z: number;
  readonly size: number;
}

interface Perch {
  readonly mesh: Mesh;
  readonly nx: number;
  readonly bird: Bird;
  lastHop: number;
}

const rand = Math.random;
const between = (r: readonly number[]): number =>
  (r[0] ?? 0) + rand() * ((r[1] ?? 0) - (r[0] ?? 0));

export class Ambient {
  private readonly _all: Mesh[] = [];
  private readonly _flies: Fly[] = [];
  private readonly _lady: { mesh: Mesh; nx: number; dir: number; rest: number } | null;
  private readonly _perches: Perch[] = [];
  private readonly _bee: Mesh | null;
  /** The Garden's small creatures live only in the Garden (a fair has its own ambience: confetti and dust, and its own gang). */
  private readonly _garden = stagePlace() === 'garden';
  private readonly _drift: Drift;
  private readonly _cat: SleepingCat | null;
  private _fence: { x: number; y: number; z: number; k: number; h: number } | null = null;
  private _shape = '';

  constructor(
    private readonly _scene: Scene,
    _sparks: Sparks,
    _low: boolean,
  ) {
    const A = AMBIENT.butterflies;
    const looks: [string, string][] = [
      ['#ffd84a', '#f08a2b'],
      ['#a9cdff', '#5f8fe0'],
      ['#ffb99a', '#e0645c'],
      ['#d9b8ff', '#9066d6'],
    ];
    for (let i = 0; i < (!this._garden ? 0 : _low ? A.n - 2 : A.n); i++) {
      const [w, sp] = looks[i % looks.length] as [string, string];
      const z = A.z[0] + (A.z[1] - A.z[0]) * (i / Math.max(1, A.n - 1));
      const mesh = sprite(_scene, butterfly(w, sp), z, 5, A.alpha);
      this._flies.push({
        mesh,
        aspect: 1.5,
        phase: rand() * TAU,
        period: between(A.periodS),
        hz: between(A.flapHz),
        cx: (i % 2 ? 1 : -1) * (0.15 + rand() * 0.5),
        cy: 0.12 + rand() * 0.3,
        ax: 0.2 + rand() * 0.22,
        ay: 0.16 + rand() * 0.14,
        z,
        size: A.size * (0.8 + rand() * 0.4),
      });
      this._all.push(mesh);
    }
    const L = AMBIENT.ladybird;
    this._lady = this._garden
      ? { mesh: sprite(_scene, ladybird(), L.z), nx: 0.7, dir: 1, rest: 1 }
      : null;
    if (this._lady) this._all.push(this._lady.mesh);
    for (let i = 0; i < (this._garden ? AMBIENT.birds.n : 0); i++) {
      const b: Bird = {
        mode: 'perch',
        t: 0,
        hopIn: between(AMBIENT.birds.hopS),
        len: 0,
        dir: i === 0 ? -1 : 1,
      };
      const mesh = sprite(_scene, bird(), -0.6, 5);
      this._perches.push({ mesh, nx: i === 0 ? -0.46 : 0.58, bird: b, lastHop: -9 });
      this._all.push(mesh);
    }
    this._bee = this._garden ? sprite(_scene, bee(), AMBIENT.bee.z) : null;
    if (this._bee) this._all.push(this._bee);
    this._drift = new Drift(_scene, _sparks, _low);
    // A friend in the Garden's scenery: Marmalade asleep (with the gang off, the cat is as she was, a target).
    this._cat = this._garden && gangFor('garden') ? new SleepingCat(_scene) : null;
  }

  private _fenceTop(s: Stage): { x: number; y: number; z: number; k: number; h: number } {
    const shape = `${s.width},${s.height},${s.d}`;
    if (!this._fence || shape !== this._shape) {
      this._shape = shape;
      const mid = fenceOf(s);
      const b = mid[Math.floor(mid.length / 2)];
      const zs = b ? b.z / s.d : -0.7;
      this._fence = {
        x: 0,
        y: b ? b.y + b.h * 0.96 : s.floorY,
        z: b?.z ?? zs * s.d,
        k: 1 / (1 - zs),
        h: b?.h ?? 100,
      };
    }
    return this._fence;
  }

  /** True when a splash at logic (x, y) is near a perched bird. */
  private _near(s: Stage, p: Perch, sx: number, sy: number): boolean {
    const f = this._fenceTop(s);
    const seen = shownAt(s, (p.nx * s.width) / 2 / f.k, f.y, f.z / s.d);
    const dx = MID.x + seen.x - sx;
    const dy = MID.y - seen.y - sy;
    return Math.hypot(dx, dy) < AMBIENT.birds.fleeNear;
  }

  /** A bomb burst at logic (x, y): near birds take off. */
  scare(s: Stage, x: number, y: number): void {
    this._cat?.scare(s, x, y);
    for (const p of this._perches)
      if (p.bird.mode === 'perch' && this._near(s, p, x, y)) p.bird.hopIn = -1e9;
  }

  step(s: Stage, dt: number, t: number): void {
    this._butterflies(s, t);
    this._ladybird(s, dt, t);
    this._birds(s, dt, t);
    this._beeStep(s, t);
    this._drift.step(s, dt, t);
    this._cat?.step(s, dt, t);
  }

  private _butterflies(s: Stage, t: number): void {
    for (const f of this._flies) {
      const p = figureEight(t, f.period, f.phase, f.ax, f.ay);
      const spot = atSeen(s, f.cx + p.x, f.cy + p.y, f.z);
      const w = (f.size / spot.k) * f.aspect;
      f.mesh.position.set(spot.x, spot.y, spot.z);
      f.mesh.scale.set(w * flap(t, f.hz, f.phase), f.size / spot.k, 1);
      f.mesh.rotation.z = -p.dx * 0.28;
    }
  }

  private _ladybird(s: Stage, dt: number, t: number): void {
    const l = this._lady;
    if (!l) return;
    const L = AMBIENT.ladybird;
    l.rest -= dt;
    if (l.rest <= 0) {
      l.rest = between(L.pauseS);
      l.dir = -l.dir;
    }
    const walking = Math.sin(t * 0.7) > -0.3 && l.rest > 0.6 ? 1 : 0;
    l.nx += (l.dir * walking * L.speed * dt) / (s.width / 2);
    const r = L.rangeNx;
    if (Math.abs(l.nx) < r[0] || Math.abs(l.nx) > r[1])
      l.nx = Math.max(r[0], Math.min(r[1], Math.abs(l.nx))) * (l.nx < 0 ? -1 : 1);
    const spot = onLawn(s, l.nx, L.z);
    const sz = L.size / spot.k;
    l.mesh.position.set(spot.x, spot.y + sz * 0.3, spot.z);
    l.mesh.scale.set(sz * 1.33 * (l.dir < 0 ? -1 : 1), sz, 1);
  }

  private _birds(s: Stage, dt: number, t: number): void {
    const f = this._fenceTop(s);
    const B = AMBIENT.birds;
    const sz = B.size / f.k;
    for (const p of this._perches) {
      const b = p.bird;
      stepBird(b, dt, b.hopIn <= -1e8, B, rand);
      if (b.mode === 'perch' && b.hopIn <= 0 && b.hopIn > -1e8) {
        b.hopIn = between(B.hopS);
        p.lastHop = t;
      }
      const px = (p.nx * s.width) / 2 / f.k;
      const out = (s.width * 0.75) / f.k;
      let x = px;
      let y = f.y + sz * 0.42;
      let wing = 1;
      if (b.mode === 'perch') y += hop(t - p.lastHop) * B.hop;
      else if (b.mode === 'away') {
        p.mesh.visible = false;
        continue;
      } else {
        const fl = flight(b.mode === 'flee' ? b.t / b.len : b.t / b.len, b.mode === 'flee');
        x = px + b.dir * out * fl.x;
        y += fl.y * s.height * 0.3 * (1 / f.k);
        wing = 1 + 0.16 * Math.sin(t * 38);
      }
      p.mesh.visible = true;
      const face = b.mode === 'flee' ? b.dir : b.mode === 'return' ? -b.dir : p.nx < 0 ? 1 : -1;
      p.mesh.position.set(x, y, f.z + 6);
      p.mesh.scale.set(sz * 1.1 * face, sz * wing, 1);
      p.mesh.rotation.z = b.mode === 'flee' ? face * 0.35 : b.mode === 'return' ? -face * 0.25 : 0;
    }
  }

  private _beeStep(s: Stage, t: number): void {
    if (!this._bee) return;
    const B = AMBIENT.bee;
    const home = onLawn(s, -0.62, B.z);
    const w = t * 2.3;
    const r = B.orbit / home.k;
    const cy = home.y + (s.height * 0.07) / home.k;
    const x = home.x + Math.cos(w) * r + Math.sin(w * 2.7) * r * 0.2;
    const y = cy + Math.sin(w * 1.3) * r * 0.55;
    const sz = B.size / home.k;
    this._bee.position.set(x, y, home.z);
    this._bee.scale.set(
      sz * 1.2 * (Math.sin(w) > 0 ? -1 : 1),
      sz * (0.85 + 0.15 * Math.sin(t * B.wingHz * Math.PI)),
      1,
    );
  }

  destroy(): void {
    this._drift.destroy();
    this._cat?.destroy();
    for (const m of this._all) {
      this._scene.remove(m);
      (m.material as MeshBasicMaterial).map?.dispose();
      (m.material as MeshBasicMaterial).dispose();
    }
  }
}
