/** The far lawn's sprinkler with its pale rainbow, and the seeds drifting through the air. */

import type { Mesh, Scene } from 'three';

import type { Stage } from '../../diorama/dioramaRules';
import { AMBIENT, PALETTE } from './life.data';
import { rainbow } from './lifeArt';
import { atSeen, onLawn } from './lifePlace';
import { sprite } from './lifeSprite';
import { DOT, GLINT, type Sparks } from './Sparks';

const TAU = Math.PI * 2;
const rand = Math.random;

export class Drift {
  private readonly _rainbow: Mesh | null;
  private _sprinkleT = 0;
  private readonly _seeds: { nx: number; ny: number; z: number; phase: number }[] = [];

  constructor(
    private readonly _scene: Scene,
    private readonly _sparks: Sparks,
    private readonly _low: boolean,
  ) {
    this._rainbow = _low ? null : sprite(_scene, rainbow(), AMBIENT.sprinkler.z, 4, 0.24);
    const S = AMBIENT.seeds;
    for (let i = 0; i < (_low ? S.nLow : S.n); i++) {
      this._seeds.push({
        nx: rand() * 2 - 1,
        ny: -0.05 + rand() * 0.6,
        z: S.z[0] + rand() * (S.z[1] - S.z[0]),
        phase: rand() * TAU,
      });
    }
  }

  step(s: Stage, dt: number, t: number): void {
    this._sprinkler(s, dt, t);
    this._seedsStep(s, t);
  }

  private _sprinkler(s: Stage, dt: number, t: number): void {
    const P = AMBIENT.sprinkler;
    const base = onLawn(s, P.nx, P.z);
    if (this._rainbow) {
      const rw = P.rainbow / base.k;
      this._rainbow.position.set(base.x - rw * 0.05, base.y + rw * 0.18, base.z - 4);
      this._rainbow.scale.set(rw, rw * 0.52, 1);
    }
    this._sprinkleT += dt;
    const every = 1 / ((this._low ? P.jetsLow : P.jets) * 1.1);
    while (this._sprinkleT > every) {
      this._sprinkleT -= every;
      const sweep = Math.sin((t / P.turnS) * TAU);
      const a = sweep * 0.85 + (rand() - 0.5) * 0.12;
      this._sparks.emit({
        x: base.x,
        y: base.y + 4,
        z: base.z,
        vx: (Math.sin(a) * P.speed * 0.9) / base.k,
        vy: (P.speed * P.rise) / base.k + rand() * 20,
        vz: 0,
        g: 330 / base.k,
        life: 1.4,
        rgb: PALETTE.water,
        s0: 4.5,
        s1: 3,
        shape: DOT,
        floor: base.y,
      });
    }
  }

  private _seedsStep(s: Stage, t: number): void {
    const S = AMBIENT.seeds;
    this._seeds.forEach((d, i) => {
      const nx = ((d.nx + 1 + (t * 0.012 + d.phase * 0.01)) % 2) - 1;
      const ny = d.ny + Math.sin(t * 0.6 + d.phase) * 0.04;
      const spot = atSeen(s, nx, ny, d.z);
      this._sparks.slot(
        i,
        spot.x + Math.sin(t * 0.9 + d.phase) * S.driftPx,
        spot.y,
        spot.z,
        S.size,
        0.85,
        PALETTE.seed,
        i % 2 ? GLINT : DOT,
      );
    });
  }

  destroy(): void {
    if (!this._rainbow) return;
    this._scene.remove(this._rainbow);
    const m = this._rainbow.material as { map?: { dispose(): void } | null; dispose(): void };
    m.map?.dispose();
    m.dispose();
  }
}
