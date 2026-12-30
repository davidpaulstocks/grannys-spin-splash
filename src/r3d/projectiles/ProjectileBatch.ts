/**
 * All the shots of one kind in the air, their trails and their landings: three instanced draws (the
 * shots, their Ink, the bits), never more than `capsFor` allows. The game's own bolts do the flying and
 * the hitting; this only shows them.
 */

import {
  type BufferGeometry,
  Color,
  InstancedMesh,
  Matrix4,
  Quaternion,
  Vector3,
  type MeshToonMaterial,
  type Scene,
} from 'three';

import type { P3 } from '../project';
import { SpeedStreaks } from '../bomb/SpeedStreaks';
import { STREAK, STREAK_TINT } from '../stage/shot.data';
import { inkShare, outlineMaterial, toonMaterial, toonUniforms } from '../toon';
import { BIT, SHOT_INK_PX } from './projectile.data';
import type { ProjectileSpec } from './projectile.types';
import {
  bitSize,
  bitStretch,
  burstBits,
  capsFor,
  pour,
  shed,
  stepBits,
  trailBit,
  wobbleAt,
  type Bit,
  type Rand,
} from './projectileRules';
import { buildBit, buildProjectile } from './projectileShapes';

const UP = new Vector3(0, 1, 0);

/** One shot this frame. */
export interface ShotView {
  /** The same for one shot all its way: its trail and its wobble hang on it. */
  readonly id: number;
  /** Where it is, its radius there and the way it flies, in the scene's units. */
  readonly at: P3;
  readonly r: number;
  readonly dir: P3;
  /** Longer along its flight by this much (1 is its own shape). */
  readonly stretch?: number;
  /** Colours the body in place of its own; trims keep theirs. */
  readonly tint?: number | undefined;
  /** Still in the launcher: it leaves no trail. */
  readonly held?: boolean;
  /** A fast one is drawn longer along its way. */
  readonly smear?: boolean;
}

/** A shot's shape, and the part of it that is outlined. */
export interface ShotShape {
  readonly body: BufferGeometry;
  readonly ink: BufferGeometry;
}

/** How much longer than its shape a shot with a streak `len` radii long is drawn. */
const smearOf = (len: number): number => 1 + STREAK.smear * Math.min(1, len / STREAK.maxLen);

interface Flight {
  at: P3;
  ageS: number;
  carry: number;
  seen: boolean;
}

/** Lets an instance's colour reach only the vertices marked with `aTint`. */
function tintBodies(m: MeshToonMaterial): MeshToonMaterial {
  const before = m.onBeforeCompile.bind(m);
  const key = m.customProgramCacheKey();
  m.onBeforeCompile = (shader, gl) => {
    before(shader, gl);
    shader.vertexShader =
      'attribute float aTint;\n' +
      shader.vertexShader.replace(
        '#include <color_vertex>',
        '#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\n  vColor.rgb = mix(color.rgb, instanceColor.rgb, instanceColor.r < 0.0 ? 0.0 : aTint);\n#endif',
      );
  };
  m.customProgramCacheKey = () => `${key}-tint`;
  return m;
}

export class ProjectileBatch {
  private readonly _uni = toonUniforms();
  private readonly _shots: InstancedMesh;
  private readonly _ink: InstancedMesh;
  private readonly _bitMesh: InstancedMesh;
  private readonly _flights = new Map<number, Flight>();
  private readonly _bits: Bit[] = [];
  private readonly _caps: { shots: number; bits: number };
  private readonly _m = new Matrix4();
  private readonly _q = new Quaternion();
  private readonly _turn = new Quaternion();
  private readonly _at = new Vector3();
  private readonly _dir = new Vector3();
  private readonly _size = new Vector3();
  private readonly _colour = new Color();
  private readonly _streaks: SpeedStreaks;
  private _n = 0;
  private _dtS = 0;
  private _dealt = 0;

  constructor(
    readonly spec: ProjectileSpec,
    private readonly _scene: Scene,
    lowPower: boolean,
    private readonly _rand: Rand = Math.random,
    /** A launcher's own shot (shared and kept by its model); none: the spec's. */
    own: ShotShape | null = null,
  ) {
    this._caps = capsFor(lowPower);
    const made = own ? null : buildProjectile(spec.id);
    const shape = own ?? { body: made as BufferGeometry, ink: made as BufferGeometry };
    this._shots = new InstancedMesh(
      shape.body,
      tintBodies(toonMaterial(this._uni, { shine: 'wet' })),
      this._caps.shots,
    );
    this._ink = new InstancedMesh(shape.ink, outlineMaterial(this._uni), this._caps.shots);
    this._bitMesh = new InstancedMesh(
      buildBit(spec.bit),
      toonMaterial(this._uni, { colour: 0xffffff }),
      this._caps.bits,
    );
    this._streaks = new SpeedStreaks(_scene, this._caps.shots, lowPower);
    for (const m of [this._shots, this._bitMesh]) m.setColorAt(0, this._colour);
    for (const m of [this._shots, this._ink, this._bitMesh]) {
      m.count = 0;
      m.frustumCulled = false;
      _scene.add(m);
    }
  }

  /** Starts a frame `dtS` seconds after the last, for a view this big (logical px: the outline's width hangs on it). */
  begin(dtS: number, view: { readonly width: number; readonly height: number }): void {
    inkShare(this._uni, SHOT_INK_PX, view);
    this._n = 0;
    this._streaks.begin();
    this._dtS = dtS;
    for (const f of this._flights.values()) f.seen = false;
  }

  /** Shows one shot; its trail is shed by how far it has come. */
  shot(s: ShotView): void {
    if (this._n >= this._caps.shots) return;
    const f = this._fly(s);
    const len = s.held ? 0 : this._streaks.add(s.at, s.r, s.dir, s.tint ?? STREAK_TINT);
    const { along, across } = wobbleAt(
      this.spec,
      f.ageS,
      (s.stretch ?? 1) * (s.smear ? smearOf(len) : 1),
    );
    this._aim(s.dir);
    this._q.multiply(this._turn.setFromAxisAngle(UP, f.ageS * this.spec.spin));
    this._at.set(s.at.x, s.at.y, s.at.z);
    this._size.set(s.r * across, s.r * along, s.r * across);
    this._m.compose(this._at, this._q, this._size);
    this._shots.setMatrixAt(this._n, this._m);
    this._ink.setMatrixAt(this._n, this._m);
    // A red under zero says "its own colours" to `tintBodies`.
    if (s.tint === undefined) this._colour.setRGB(-1, 0, 0);
    else this._colour.set(s.tint);
    this._shots.setColorAt(this._n, this._colour);
    this._n++;
  }

  /** A shot lands: call it in the frame the game's own impact plays, which carries on from here. */
  land(id: number, at: P3, r: number): void {
    this._flights.delete(id);
    pour(this._bits, burstBits(this.spec, at, r, this._rand), this._caps.bits);
  }

  /** Closes the frame; true while anything of this kind is showing. */
  end(): boolean {
    for (const [id, f] of this._flights) if (!f.seen) this._flights.delete(id);
    stepBits(this._bits, this.spec.gravity, this._dtS);
    this._bits.forEach((b, i) => this._drawBit(b, i));
    this._shots.count = this._ink.count = this._n;
    this._streaks.end();
    this._bitMesh.count = this._bits.length;
    for (const m of [this._shots, this._ink, this._bitMesh]) {
      m.visible = m.count > 0;
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
    return this._n + this._bits.length > 0;
  }

  /** Instances drawn this frame, outlines counted. */
  get drawn(): number {
    return this._n * 2 + this._bits.length;
  }

  destroy(): void {
    this._streaks.destroy();
    for (const m of [this._shots, this._ink, this._bitMesh]) {
      this._scene.remove(m);
      m.geometry.dispose();
      (Array.isArray(m.material) ? m.material : [m.material]).forEach((x) => {
        x.dispose();
      });
      m.dispose();
    }
  }

  private _fly(s: ShotView): Flight {
    const old = this._flights.get(s.id);
    if (!old) {
      const f = { at: s.at, ageS: 0, carry: 0, seen: true };
      this._flights.set(s.id, f);
      return f;
    }
    const step = { x: s.at.x - old.at.x, y: s.at.y - old.at.y, z: s.at.z - old.at.z };
    const { n, carry } = shed(
      old.carry,
      Math.hypot(step.x, step.y, step.z),
      this.spec.trail.everyPx,
    );
    const k = this._dtS > 0 ? 1 / this._dtS : 0;
    const v = { x: step.x * k, y: step.y * k, z: step.z * k };
    const more = Array.from({ length: s.held ? 0 : n }, (_, i) => {
      const back = (i + 1) / n;
      const at = {
        x: s.at.x - step.x * back,
        y: s.at.y - step.y * back,
        z: s.at.z - step.z * back,
      };
      return trailBit(this.spec, at, s.r, v, this._dealt++, this._rand);
    });
    pour(this._bits, more, this._caps.bits);
    Object.assign(old, { at: s.at, carry, ageS: old.ageS + this._dtS, seen: true });
    return old;
  }

  private _aim(dir: P3): void {
    this._dir.set(dir.x, dir.y, dir.z);
    if (this._dir.lengthSq() < 1e-6) this._dir.copy(UP);
    this._q.setFromUnitVectors(UP, this._dir.normalize());
  }

  private _drawBit(b: Bit, i: number): void {
    const r = bitSize(b);
    this._aim({ x: b.vx, y: b.vy, z: b.vz });
    if (this.spec.bit === 'drop') {
      const k = bitStretch(b);
      this._size.set(r / Math.sqrt(k), r * k, r / Math.sqrt(k));
    } else {
      this._q.multiply(this._turn.setFromAxisAngle(UP, b.turn + (b.life - b.left) * BIT.tumble));
      this._size.setScalar(r);
    }
    this._bitMesh.setMatrixAt(i, this._m.compose(this._at.set(b.x, b.y, b.z), this._q, this._size));
    this._bitMesh.setColorAt(i, this._colour.set(b.colour));
  }
}
