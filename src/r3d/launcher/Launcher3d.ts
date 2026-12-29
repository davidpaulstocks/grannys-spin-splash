/**
 * Granny's launcher in true 3D: the body, her two gloves, the band, the pouch, and a soft shadow under it
 * all. It only draws the pose `launcherPose.ts` works out. The body is the wooden sling until `wear` puts
 * another in its place (a blaster's own relief model); hands, band, pouch and every move stay the same.
 */

import {
  Group,
  Mesh,
  Vector3,
  type BufferGeometry,
  type Material,
  type Scene,
  type Texture,
} from 'three';

import { groundShadow, shadowSpot } from '../paint/groundShadow';
import { rounded, type Rounded } from '../paint/rounder';
import { eyeDistance, toSpace, type P3 } from '../project';
import { BAND, DEPTHS, PAINT, TOON } from '../r3d.data';
import { inkShare, outlineMaterial, toonMaterial, toonUniforms, type ToonUniforms } from '../toon';
import { BandTube } from './BandTube';
import type { Hold } from './handGeo';
import { SLING_HOLD, cupGeometry, handsGeometry, launcherGeometry } from './launcherGeo';
import {
  TIP,
  bandLine,
  poseLauncher,
  toWorld,
  type LauncherPose,
  type Loosed,
  type RigSnap,
} from './launcherPose';
import { carried, moveMatrix, type MovingPart } from './moves';
import { mul, sub } from './vec';

/** The muzzle, in the launcher's own space. */
const SEAT: P3 = { x: 0, y: 1, z: 0 };
const UP = new Vector3(0, 1, 0);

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
  /** Where that shot waits (none given: at the muzzle). */
  readonly seat?: P3;
  /** What works on it, in the order the shape's `aMove` numbers them; and how it is held. */
  readonly parts?: readonly MovingPart[];
  readonly hold?: Hold;
}

/** The shapes built in code, each made once: the launcher is stood up again in every world. */
const made = new Map<unknown, BufferGeometry>();
function once(key: unknown, make: () => BufferGeometry): BufferGeometry {
  const old = made.get(key) ?? make();
  made.set(key, old);
  return old;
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
  private _hands: Mesh[] = [];
  private _held: Hold | null = null;
  private _tip: P3 = TIP;
  private _seat: P3 = SEAT;
  private _parts: readonly MovingPart[] = [];

  constructor(
    private readonly _scene: Scene,
    body: LauncherBody | null = null,
    /** Coarse shapes are rounded off (a device that draws sharp). */
    private readonly _round = false,
  ) {
    this._root.rotation.order = 'ZYX';
    const cup = this._smooth(once('cup', cupGeometry)).geometry;
    this._cup.add(
      new Mesh(cup, toonMaterial(this._thin, { colour: PAINT.leather, look: 'leather' })),
      new Mesh(cup, outlineMaterial(this._thin)),
    );
    this._band = new BandTube(
      toonMaterial(this._thin, { colour: PAINT.band }),
      outlineMaterial(this._thin),
    );
    this._shadow = groundShadow();
    this.wear(body);
    for (const o of this._shown()) {
      o.traverse((c) => (c.frustumCulled = false));
      _scene.add(o);
    }
  }

  private _smooth(geometry: BufferGeometry, ink = geometry): Rounded {
    return this._round ? rounded(geometry, ink) : { geometry, ink };
  }

  /** Puts `body` in the hands, or the wooden sling again (null). Call it between pulls. */
  wear(body: LauncherBody | null): void {
    this._body.forEach((m) => this._root.remove(m));
    drop(this._body);
    this._grip(body?.hold ?? SLING_HOLD);
    const { geometry: g, ink } = this._smooth(
      body?.geometry ?? once('sling', launcherGeometry),
      body?.ink,
    );
    this._tip = body?.tip ?? TIP;
    this._seat = body?.seat ?? SEAT;
    this._parts = body?.parts ?? [];
    this._uni.moves.value.forEach((m) => m.identity());
    const tied = body?.tip !== null;
    this._cup.visible = this._band.visible = tied;
    this._body = [
      new Mesh(
        g,
        toonMaterial(this._uni, {
          flex: true,
          moves: true,
          ...(body?.map ? { map: body.map } : {}),
          ...(body ? {} : { shine: 'sheen' }),
        }),
      ),
      new Mesh(ink, outlineMaterial(this._uni, { flex: true, moves: true })),
    ];
    this._body.forEach((m) => (m.frustumCulled = false));
    this._root.add(...this._body);
  }

  /** Closes the hands on it another way. */
  private _grip(hold: Hold): void {
    if (hold === this._held) return;
    this._held = hold;
    this._hands.forEach((m) => this._root.remove(m));
    drop(this._hands);
    const g = this._smooth(once(hold, () => handsGeometry(hold))).geometry;
    this._hands = [new Mesh(g, toonMaterial(this._uni)), new Mesh(g, outlineMaterial(this._uni))];
    this._hands.forEach((m) => (m.frustumCulled = false));
    this._root.add(...this._hands);
  }

  /** Works its parts for this frame. */
  private _work(s: RigSnap, loosed: Loosed | null): void {
    const drive = { pull: s.pull, loosedMs: loosed?.ms ?? null, nowMs: s.nowMs };
    this._parts.forEach((part, i) => {
      const m = this._uni.moves.value[i + 1];
      if (m) moveMatrix(part, drive, m);
    });
  }

  /** `p`, a point of the resting launcher, carried by the working part that has `what`. */
  private _with(what: 'seat' | 'tie', p: P3, side = 0): P3 {
    const i = this._parts.findIndex(
      (part) => part[what] && (side === 0 || Math.sign(part.pivot.x) === side),
    );
    return carried(p, i < 0 ? undefined : this._uni.moves.value[i + 1]);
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
    this._work(s, loosed);
    // Limbs that work, and a launcher with no band, are not bent by the pull as a sling's arms are.
    const bends = this._cup.visible && !this._parts.some((part) => part.tie);
    this._uni.flex.value = bends ? p.flex : 0;
    this._uni.bend.value = bends ? p.bend : 0;
    inkShare(this._uni, TOON.outlinePx, view);
    inkShare(this._thin, TOON.thinOutlinePx, view);
    this._cup.position.set(p.pouch.x, p.pouch.y, p.pouch.z);
    this._cup.scale.setScalar(p.cup);
    this._cup.quaternion.setFromUnitVectors(UP, this._dir.set(p.opens.x, p.opens.y, p.opens.z));
    this._layBand(p, s.pouch ? 0 : 1);
    const under = shadowSpot(s.pivot, p.scale);
    const at = toSpace(under.at, DEPTHS.shadow * d, d);
    this._shadow.position.set(at.x, at.y, at.z);
    this._shadow.scale.set(under.width, under.height, 1);
    if (this._cup.visible) return p;
    const seat = toWorld(p, this._with('seat', this._seat));
    return { ...p, balloon: seat, opens: mul(sub(seat, p.at), 1 / p.scale) };
  }

  private _layBand(p: LauncherPose, slack: number): void {
    p.tips.forEach((flexed, side) => {
      const own = { ...this._tip, x: this._tip.x * (side ? 1 : -1) };
      const limb = this._parts.some((part) => part.tie);
      const tip = limb ? toWorld(p, this._with('tie', own, side ? 1 : -1)) : flexed;
      // Tied through the pouch's own lip, on its side.
      this._tie
        .set((side ? 1 : -1) * p.cup * Math.cos(BAND.lip), p.cup * Math.sin(BAND.lip), 0)
        .applyQuaternion(this._cup.quaternion)
        .add(this._cup.position);
      const { points, radius } = bandLine(tip, this._tie, p.scale, slack);
      this._band.lay(side, points, radius);
    });
  }

  private _shown(): (Mesh | Group)[] {
    return [this._shadow, this._root, this._cup, this._band];
  }

  destroy(): void {
    for (const o of this._shown()) {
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
    (m.material as Material).dispose();
  }
}
