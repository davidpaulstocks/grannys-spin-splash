/** Granny's launcher in true 3D: the sling, her two gloves, the band in short pieces, the pouch, and a soft shadow under it all. It only draws the pose `launcherPose.ts` works out. */

import {
  CanvasTexture,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  Quaternion,
  Vector3,
  type BufferGeometry,
  type Scene,
} from 'three';

import { COLOUR, shade } from '../../utils/colour';
import { eyeDistance, spanAt, toSpace, type P3 } from '../project';
import { BAND, DEPTHS, TOON } from '../r3d.data';
import { outlineMaterial, toonMaterial, toonUniforms, type ToonUniforms } from '../toon';
import { cupGeometry, handsGeometry, launcherGeometry, pieceGeometry } from './launcherGeo';
import {
  bandLine,
  poseLauncher,
  type LauncherPose,
  type Loosed,
  type RigSnap,
} from './launcherPose';

const UP = new Vector3(0, 1, 0);
const SHADOW_TEX = 64;

export class Launcher3d {
  private readonly _body = new Group();
  private readonly _uni: ToonUniforms = toonUniforms();
  private readonly _cupUni: ToonUniforms = toonUniforms();
  private readonly _cup = new Group();
  private readonly _band: InstancedMesh;
  private readonly _bandInk: InstancedMesh;
  private readonly _shadow: Mesh;
  private readonly _m = new Matrix4();
  private readonly _q = new Quaternion();
  private readonly _dir = new Vector3();
  private readonly _mid = new Vector3();
  private readonly _size = new Vector3();

  constructor(private readonly _scene: Scene) {
    const solid = (g: BufferGeometry, flex: boolean): Mesh[] => [
      new Mesh(g, toonMaterial(this._uni, { flex })),
      new Mesh(g, outlineMaterial(this._uni, { flex })),
    ];
    this._body.add(...solid(launcherGeometry(), true), ...solid(handsGeometry(), false));
    this._body.rotation.order = 'ZYX';
    const cup = cupGeometry();
    this._cup.add(
      new Mesh(
        cup,
        toonMaterial(this._cupUni, { colour: shade(COLOUR.heatOrange, 0.55), open: true }),
      ),
      new Mesh(cup, outlineMaterial(this._cupUni)),
    );
    const n = BAND.segments * 2;
    const piece = pieceGeometry();
    this._band = new InstancedMesh(
      piece,
      toonMaterial(this._cupUni, { colour: COLOUR.grannyPink }),
      n,
    );
    this._bandInk = new InstancedMesh(piece, outlineMaterial(this._cupUni, { swell: false }), n);
    this._shadow = blob();
    for (const o of [this._shadow, this._body, this._cup, this._band, this._bandInk]) {
      o.traverse((c) => (c.frustumCulled = false));
      _scene.add(o);
    }
  }

  /** Lays the launcher out for this frame; returns the pose, for the shot that leaves it. */
  pose(s: RigSnap, loosed: Loosed | null, viewHeight: number): LauncherPose {
    const d = eyeDistance(viewHeight);
    const p = poseLauncher(s, loosed, d);
    this._body.position.set(p.at.x, p.at.y, p.at.z);
    this._body.rotation.set(p.rx, p.ry, p.rz);
    this._body.scale.setScalar(p.scale);
    const px = spanAt(p.at.z, d);
    this._uni.flex.value = p.flex;
    this._uni.bend.value = p.bend;
    this._uni.swell.value = TOON.outlinePx / px / p.scale;
    this._layCup(p, px);
    this._layBand(p, px, s.pouch ? 0 : 1);
    const under = toSpace({ x: s.pivot.x, y: s.pivot.y }, DEPTHS.shadow * d, d);
    this._shadow.position.set(under.x, under.y, under.z);
    this._shadow.scale.set(p.scale * 1.7, p.scale * 0.85, 1);
    return p;
  }

  private _layCup(p: LauncherPose, px: number): void {
    const r = BAND.cupRadius * p.scale;
    this._cup.position.set(p.pouch.x, p.pouch.y, p.pouch.z);
    this._cup.scale.setScalar(r);
    // It opens toward the middle of the fork.
    const [l, t] = p.tips;
    this._dir.set(
      (l.x + t.x) / 2 - p.pouch.x,
      (l.y + t.y) / 2 - p.pouch.y,
      (l.z + t.z) / 2 - p.pouch.z,
    );
    if (this._dir.lengthSq() > 1)
      this._cup.quaternion.setFromUnitVectors(UP, this._dir.normalize());
    this._cupUni.swell.value = TOON.thinOutlinePx / px / r;
  }

  private _layBand(p: LauncherPose, px: number, slack: number): void {
    const r = BAND.cupRadius * p.scale;
    const ink = TOON.thinOutlinePx / px;
    p.tips.forEach((tip, side) => {
      // Tied at the pouch's own edge, on its side.
      this._mid.set(side ? r : -r, r * 0.12, 0).applyQuaternion(this._cup.quaternion);
      const end = {
        x: p.pouch.x + this._mid.x,
        y: p.pouch.y + this._mid.y,
        z: p.pouch.z + this._mid.z,
      };
      const { points, radius } = bandLine(tip, end, p.scale, slack);
      for (let i = 0; i < BAND.segments; i++) {
        const k = side * BAND.segments + i;
        this._piece(this._band, k, points[i] as P3, points[i + 1] as P3, radius);
        this._piece(this._bandInk, k, points[i] as P3, points[i + 1] as P3, radius + ink);
      }
    });
    this._band.instanceMatrix.needsUpdate = true;
    this._bandInk.instanceMatrix.needsUpdate = true;
  }

  private _piece(mesh: InstancedMesh, i: number, a: P3, b: P3, r: number): void {
    this._dir.set(b.x - a.x, b.y - a.y, b.z - a.z);
    const len = Math.max(0.01, this._dir.length());
    this._q.setFromUnitVectors(UP, this._dir.normalize());
    this._mid.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
    this._size.set(r, len / 2, r);
    mesh.setMatrixAt(i, this._m.compose(this._mid, this._q, this._size));
  }

  destroy(): void {
    for (const o of [this._shadow, this._body, this._cup, this._band, this._bandInk]) {
      this._scene.remove(o);
      o.traverse((c) => {
        if (!(c instanceof Mesh)) return;
        c.geometry.dispose();
        (c.material as MeshBasicMaterial).dispose();
      });
    }
    this._band.dispose();
    this._bandInk.dispose();
  }
}

/** A soft dark oval: the only shadow there is. */
function blob(): Mesh {
  const c = document.createElement('canvas');
  c.width = c.height = SHADOW_TEX;
  const g = c.getContext('2d');
  if (g) {
    const half = SHADOW_TEX / 2;
    const fade = g.createRadialGradient(half, half, 0, half, half, half);
    fade.addColorStop(0, 'rgba(255,255,255,0.45)');
    fade.addColorStop(0.55, 'rgba(255,255,255,0.28)');
    fade.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = fade;
    g.fillRect(0, 0, SHADOW_TEX, SHADOW_TEX);
  }
  const m = new MeshBasicMaterial({
    map: new CanvasTexture(c),
    color: COLOUR.ink,
    transparent: true,
    depthWrite: false,
  });
  const mesh = new Mesh(new PlaneGeometry(1, 1), m);
  mesh.renderOrder = -1;
  return mesh;
}
