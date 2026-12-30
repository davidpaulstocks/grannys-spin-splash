/** The water bombs in the air and the one in the pouch (one instanced shape and its outline), and the droplets that fly at a release and a landing (one more). */

import {
  Color,
  InstancedMesh,
  Matrix4,
  Quaternion,
  SphereGeometry,
  Vector3,
  type Scene,
} from 'three';

import { feelTier, lowFeel } from '../../systems/feelTier';
import { bombFeelOn } from '../../scenes/carnival/hitfeel/throw/throwRules';
import { spanAt, type P3 } from '../project';
import { BOMB, DROPS, TOON } from '../r3d.data';
import { STREAK } from '../stage/shot.data';
import { SpeedStreaks } from './SpeedStreaks';
import { outlineMaterial, toonMaterial, toonUniforms } from '../toon';

const UP = new Vector3(0, 1, 0);

interface Drop {
  at: Vector3;
  v: Vector3;
  left: number;
  size: number;
}

export class Bomb3d {
  private readonly _uni = toonUniforms();
  private readonly _balls: InstancedMesh;
  private readonly _ink: InstancedMesh;
  private readonly _drops: InstancedMesh;
  private readonly _streaks: SpeedStreaks;
  private readonly _bits: Drop[] = [];
  private readonly _max = lowFeel() ? DROPS.maxLow : DROPS.max;
  /** No smear: the least feel (any light one, with the throw's feel off). */
  private readonly _plain = bombFeelOn() ? feelTier() === 'min' : lowFeel();
  private readonly _m = new Matrix4();
  private readonly _q = new Quaternion();
  private readonly _at = new Vector3();
  private readonly _dir = new Vector3();
  private readonly _size = new Vector3();
  private readonly _colour = new Color();
  private _n = 0;

  constructor(private readonly _scene: Scene) {
    const g = new SphereGeometry(1, BOMB.sides, BOMB.rings);
    const drop = new SphereGeometry(1, 5, 3);
    this._balls = new InstancedMesh(
      g,
      toonMaterial(this._uni, { colour: 0xffffff, shine: 'wet' }),
      BOMB.max,
    );
    this._ink = new InstancedMesh(g, outlineMaterial(this._uni, { ink: false }), BOMB.max);
    this._drops = new InstancedMesh(drop, toonMaterial(this._uni, { colour: 0xffffff }), this._max);
    this._streaks = new SpeedStreaks(_scene, BOMB.max, lowFeel());
    for (const m of [this._balls, this._ink, this._drops]) {
      m.setColorAt(0, this._colour);
      m.frustumCulled = false;
      _scene.add(m);
    }
    this._ink.instanceColor = null;
  }

  /** Starts a frame's bombs. */
  begin(): void {
    this._n = 0;
    this._streaks.begin();
  }

  /** One bomb at `at`, `r` units round, flying along `dir`, stretched `along` it. */
  ball(at: P3, r: number, dir: P3, along: number, tint: number, d: number): void {
    if (this._n >= BOMB.max) return;
    this._at.set(at.x, at.y, at.z);
    const len = this._streaks.add(at, r, dir, tint);
    // A fast bomb is smeared a little longer than its shape (skipped on the weakest).
    if (len > 0 && !this._plain) along *= 1 + STREAK.smear * Math.min(1, len / STREAK.maxLen);
    this._dir.set(dir.x, dir.y, dir.z);
    if (this._dir.lengthSq() < 1e-6) this._dir.copy(UP);
    this._q.setFromUnitVectors(UP, this._dir.normalize());
    const across = 1 / Math.sqrt(along);
    this._size.set(r * across, r * along, r * across);
    this._balls.setMatrixAt(this._n, this._m.compose(this._at, this._q, this._size));
    this._balls.setColorAt(this._n, this._colour.set(tint));
    this._size.addScalar(TOON.thinOutlinePx / spanAt(at.z, d));
    this._ink.setMatrixAt(this._n, this._m.compose(this._at, this._q, this._size));
    this._n++;
  }

  /** `n` droplets burst from `at`. */
  burst(at: P3, n: number, tint: number): void {
    this._colour.set(tint);
    for (let i = 0; i < n; i++) {
      if (this._bits.length >= this._max) this._bits.shift();
      const a = Math.random() * Math.PI * 2;
      const k = 0.45 + 0.55 * Math.random();
      this._bits.push({
        at: new Vector3(at.x, at.y, at.z),
        v: new Vector3(
          Math.cos(a) * DROPS.speed * k,
          Math.sin(a) * DROPS.speed * k + DROPS.speed * 0.5,
          DROPS.towardEye * Math.random(),
        ),
        left: DROPS.lifeS * (0.7 + 0.3 * Math.random()),
        size: DROPS.size * (0.6 + 0.8 * Math.random()),
      });
    }
    for (let i = 0; i < this._max; i++) this._drops.setColorAt(i, this._colour);
    if (this._drops.instanceColor) this._drops.instanceColor.needsUpdate = true;
  }

  /** Moves the droplets and closes the frame; true while anything is in the air. */
  end(dtS: number): boolean {
    this._balls.count = this._ink.count = this._n;
    this._streaks.end();
    this._balls.instanceMatrix.needsUpdate = true;
    this._ink.instanceMatrix.needsUpdate = true;
    if (this._balls.instanceColor) this._balls.instanceColor.needsUpdate = true;
    for (let i = this._bits.length - 1; i >= 0; i--) {
      const b = this._bits[i] as Drop;
      b.left -= dtS;
      if (b.left <= 0) this._bits.splice(i, 1);
    }
    this._q.identity();
    this._bits.forEach((b, i) => {
      b.v.y -= DROPS.gravity * dtS;
      b.at.addScaledVector(b.v, dtS);
      this._size.setScalar(b.size * Math.min(1, (b.left / DROPS.lifeS) * 2));
      this._drops.setMatrixAt(i, this._m.compose(b.at, this._q, this._size));
    });
    this._drops.count = this._bits.length;
    this._drops.instanceMatrix.needsUpdate = true;
    return this._bits.length > 0;
  }

  destroy(): void {
    this._streaks.destroy();
    for (const m of [this._balls, this._ink, this._drops]) {
      this._scene.remove(m);
      m.geometry.dispose();
      (Array.isArray(m.material) ? m.material : [m.material]).forEach((x) => x.dispose());
      m.dispose();
    }
  }
}
