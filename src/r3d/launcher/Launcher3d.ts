/**
 * Granny's launcher in true 3D: the body, her two gloves, the band, the pouch, and a soft shadow under it
 * all. It only draws the pose `launcherPose.ts` works out. The body is the wooden sling until `wear` puts
 * another in its place (a blaster's own relief model); hands, band, pouch and every move stay the same.
 */

import {
  CanvasTexture,
  Group,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  Vector3,
  type BufferGeometry,
  type Scene,
  type Texture,
} from 'three';

import { COLOUR } from '../../utils/colour';
import { eyeDistance, toSpace, type P3 } from '../project';
import { BAND, DEPTHS, PAINT, TOON } from '../r3d.data';
import { inkShare, outlineMaterial, toonMaterial, toonUniforms, type ToonUniforms } from '../toon';
import { BandTube } from './BandTube';
import { cupGeometry, handsGeometry, launcherGeometry } from './launcherGeo';
import {
  TIP,
  bandLine,
  poseLauncher,
  toWorld,
  type LauncherPose,
  type Loosed,
  type RigSnap,
} from './launcherPose';
import { mul, sub } from './vec';

/** The muzzle, in the launcher's own space. */
const SEAT: P3 = { x: 0, y: 1, z: 0 };
const UP = new Vector3(0, 1, 0);
const SHADOW_TEX = 64;

/**
 * A body to wear in place of the wooden sling: the geometry out of a relief GLB, with smooth normals and
 * its painting as `map` (sRGB, `flipY` as the GLB's uvs want). Its own space must be the launcher's: the
 * grip at 0, the muzzle (midway between the band's ties) at y = 1, +z toward the eye. `tip` is where the
 * right arm ties the band; the left is its mirror. Between y 0.62 and 1.05 the arms bend with the pull.
 */
export interface LauncherBody {
  readonly geometry: BufferGeometry;
  /** None: the shape's own point colours. */
  readonly map?: Texture;
  /** The part of it that is outlined, when not all of it is. */
  readonly ink?: BufferGeometry;
  /** Null: a launcher with no band, whose shot waits at its muzzle. */
  readonly tip?: P3 | null;
}

export class Launcher3d {
  private readonly _root = new Group();
  private readonly _uni: ToonUniforms = toonUniforms();
  private readonly _thin: ToonUniforms = toonUniforms();
  private readonly _cup = new Group();
  private readonly _band: BandTube;
  private readonly _shadow: Mesh;
  private readonly _dir = new Vector3();
  private readonly _tie = new Vector3();
  private _body: Mesh[] = [];
  private _tip: P3 = TIP;

  constructor(
    private readonly _scene: Scene,
    body: LauncherBody | null = null,
  ) {
    const hands = handsGeometry();
    this._root.add(
      new Mesh(hands, toonMaterial(this._uni)),
      new Mesh(hands, outlineMaterial(this._uni)),
    );
    this._root.rotation.order = 'ZYX';
    const cup = cupGeometry();
    this._cup.add(
      new Mesh(cup, toonMaterial(this._thin, { colour: PAINT.leather })),
      new Mesh(cup, outlineMaterial(this._thin)),
    );
    this._band = new BandTube(
      toonMaterial(this._thin, { colour: PAINT.band }),
      outlineMaterial(this._thin),
    );
    this._shadow = blob();
    this.wear(body);
    for (const o of this._parts()) {
      o.traverse((c) => (c.frustumCulled = false));
      _scene.add(o);
    }
  }

  /** Puts `body` in the hands, or the wooden sling again (null). Call it between pulls. */
  wear(body: LauncherBody | null): void {
    this._body.forEach((m) => this._root.remove(m));
    drop(this._body);
    const g = body?.geometry ?? launcherGeometry();
    this._tip = body?.tip ?? TIP;
    const tied = body?.tip !== null;
    this._cup.visible = this._band.visible = tied;
    this._body = [
      new Mesh(
        g,
        toonMaterial(this._uni, {
          flex: tied,
          ...(body?.map ? { map: body.map } : {}),
          ...(body ? {} : { shine: 'sheen' }),
        }),
      ),
      new Mesh(body?.ink ?? g, outlineMaterial(this._uni, { flex: tied })),
    ];
    this._body.forEach((m) => (m.frustumCulled = false));
    this._root.add(...this._body);
  }

  /** Lays the launcher out for this frame; returns the pose, for the shot that leaves it. */
  pose(
    s: RigSnap,
    loosed: Loosed | null,
    view: { readonly width: number; readonly height: number },
  ): LauncherPose {
    const d = eyeDistance(view.height);
    const p = poseLauncher(s, loosed, d, this._tip);
    this._root.position.set(p.at.x, p.at.y, p.at.z);
    this._root.rotation.set(p.rx, p.ry, p.rz);
    this._root.scale.setScalar(p.scale);
    this._uni.flex.value = p.flex;
    this._uni.bend.value = p.bend;
    inkShare(this._uni, TOON.outlinePx, view);
    inkShare(this._thin, TOON.thinOutlinePx, view);
    this._cup.position.set(p.pouch.x, p.pouch.y, p.pouch.z);
    this._cup.scale.setScalar(p.cup);
    this._cup.quaternion.setFromUnitVectors(UP, this._dir.set(p.opens.x, p.opens.y, p.opens.z));
    this._layBand(p, s.pouch ? 0 : 1);
    const under = toSpace({ x: s.pivot.x, y: s.pivot.y }, DEPTHS.shadow * d, d);
    this._shadow.position.set(under.x, under.y, under.z);
    this._shadow.scale.set(p.scale * 1.7, p.scale * 0.85, 1);
    if (this._cup.visible) return p;
    const seat = toWorld(p, SEAT);
    return { ...p, balloon: seat, opens: mul(sub(seat, p.at), 1 / p.scale) };
  }

  private _layBand(p: LauncherPose, slack: number): void {
    p.tips.forEach((tip, side) => {
      // Tied through the pouch's own lip, on its side.
      this._tie
        .set((side ? 1 : -1) * p.cup * Math.cos(BAND.lip), p.cup * Math.sin(BAND.lip), 0)
        .applyQuaternion(this._cup.quaternion)
        .add(this._cup.position);
      const { points, radius } = bandLine(tip, this._tie, p.scale, slack);
      this._band.lay(side, points, radius);
    });
  }

  private _parts(): (Mesh | Group)[] {
    return [this._shadow, this._root, this._cup, this._band];
  }

  destroy(): void {
    for (const o of this._parts()) {
      this._scene.remove(o);
      const meshes: Mesh[] = [];
      o.traverse((c) => c instanceof Mesh && meshes.push(c));
      drop(meshes);
    }
  }
}

/** Frees what these drew with (never a painting: that is its owner's). */
function drop(meshes: readonly Mesh[]): void {
  for (const m of meshes) {
    m.geometry.dispose();
    (m.material as MeshBasicMaterial).dispose();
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
