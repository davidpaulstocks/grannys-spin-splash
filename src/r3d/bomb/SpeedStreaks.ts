/** The speed streak behind a flying bomb or shot: one instanced draw of thin cones, base at the bomb and tip trailing behind, longer the faster it goes. Pure look. */

import {
  Color,
  ConeGeometry,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  Quaternion,
  Vector3,
  type Scene,
} from 'three';

import { planNow } from '../quality/tierNow';
import { STREAK, v4camOn } from '../stage/shot.data';
import { streakLength } from './streakRules';

const UP = new Vector3(0, 1, 0);
const WHITE = new Color(0xffffff);

export class SpeedStreaks {
  private readonly _mesh: InstancedMesh;
  private readonly _m = new Matrix4();
  private readonly _q = new Quaternion();
  private readonly _at = new Vector3();
  private readonly _dir = new Vector3();
  private readonly _size = new Vector3();
  private readonly _colour = new Color();
  private _n = 0;

  constructor(
    private readonly _scene: Scene,
    private readonly _max: number,
    private readonly _low: boolean,
  ) {
    const cone = new ConeGeometry(1, 1, 8, 1, true).rotateX(Math.PI).translate(0, -0.5, 0);
    this._mesh = new InstancedMesh(
      cone,
      new MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: STREAK.opacity,
        depthWrite: false,
      }),
      _max,
    );
    this._mesh.setColorAt(0, this._colour);
    this._mesh.count = 0;
    this._mesh.frustumCulled = false;
    _scene.add(this._mesh);
  }

  begin(): void {
    this._n = 0;
  }

  /** Adds the streak of a shot at `at`, `r` round, that moved `move` since the last frame; returns how long it made it (radii, 0 for none). */
  add(
    at: { x: number; y: number; z: number },
    r: number,
    move: { x: number; y: number; z: number },
    tint: number,
  ): number {
    if (!v4camOn() || !planNow().streaks || this._n >= this._max) return 0;
    this._dir.set(move.x, move.y, move.z);
    const len = streakLength(this._dir.length() / Math.max(1e-6, r), this._low);
    if (len <= 0) return 0;
    this._q.setFromUnitVectors(UP, this._dir.normalize());
    this._at.set(at.x, at.y, at.z);
    this._size.set(r * STREAK.width, r * len, r * STREAK.width);
    this._mesh.setMatrixAt(this._n, this._m.compose(this._at, this._q, this._size));
    this._mesh.setColorAt(this._n, this._colour.set(tint).lerp(WHITE, 0.55));
    this._n++;
    return len;
  }

  end(): void {
    this._mesh.count = this._n;
    this._mesh.visible = this._n > 0;
    this._mesh.instanceMatrix.needsUpdate = true;
    if (this._mesh.instanceColor) this._mesh.instanceColor.needsUpdate = true;
  }

  destroy(): void {
    this._scene.remove(this._mesh);
    this._mesh.geometry.dispose();
    (this._mesh.material as MeshBasicMaterial).dispose();
    this._mesh.dispose();
  }
}
