/** One skinned body: a skeleton of its own, the model drawn twice (colour, then Ink) and a mixer that plays the clips. Nothing here knows the game: it is told where to stand and what is happening. */

import {
  AnimationMixer,
  BufferGeometry,
  Euler,
  LoopOnce,
  LoopRepeat,
  Object3D,
  Quaternion,
  SkinnedMesh,
  type AnimationAction,
  type Material,
  type MeshBasicMaterial,
  type MeshToonMaterial,
  type Scene,
} from 'three';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';

import type { CreatureView } from '../creatures/CreatureBatch';
import { ORDER } from '../creatures/creatures.data';
import { outlineMaterial, toonMaterial, type ToonUniforms } from '../toon';
import { resolveClip, startFor, stepClip, type ClipState, type DriveIn } from './clipRules';
import { CLIPS, ONCE, type ClipName } from './rigged.data';
import type { RigTemplate } from './loadRig';

/** The outline stands off along the skinned normal, not the one the mesh was bound with. */
function skinnedInk(m: MeshBasicMaterial): MeshBasicMaterial {
  const before = m.onBeforeCompile.bind(m);
  const key = m.customProgramCacheKey();
  m.onBeforeCompile = (s, gl) => {
    before(s, gl);
    s.vertexShader = s.vertexShader.replace('#define R3D_NORMAL normal', '#define R3D_NORMAL objectNormal');
  };
  m.customProgramCacheKey = () => `${key}-skinned`;
  return m;
}

export class RiggedSlot {
  /** In the stage: where it stands, rolled and squashed on the screen's axes, as the batches' bodies are. */
  readonly outer = new Object3D();
  /** Turned (pitch, yaw) before that. */
  private readonly _turn = new Object3D();
  private readonly _mixer: AnimationMixer;
  private readonly _actions = new Map<ClipName, AnimationAction>();
  private readonly _body: MeshToonMaterial;
  private readonly _inkM: MeshBasicMaterial;
  private readonly _q = new Quaternion();
  private readonly _e = new Euler(0, 0, 0, 'YXZ');
  private _state: ClipState;
  private _current: AnimationAction | null = null;
  /** Which picture holds it this frame, and last frame. */
  owner: unknown = null;
  used = false;

  constructor(
    private readonly _tpl: RigTemplate,
    private readonly _scene: Scene,
    u: ToonUniforms,
  ) {
    this._state = startFor(_tpl.clips.has('pop'));
    const root = clone(this._tpl.scene);
    this._body = toonMaterial(u, { look: 'plain' });
    this._body.transparent = true;
    this._inkM = skinnedInk(outlineMaterial(u));
    this._inkM.transparent = true;
    const meshes: SkinnedMesh[] = [];
    root.traverse((o) => {
      if ((o as SkinnedMesh).isSkinnedMesh) meshes.push(o as SkinnedMesh);
    });
    for (const body of meshes) {
      body.material = this._body as Material;
      body.frustumCulled = false;
      body.renderOrder = ORDER.body;
      const g = body.geometry;
      const own = new BufferGeometry().setIndex(g.getIndex());
      for (const [name, a] of Object.entries(g.attributes)) own.setAttribute(name, a);
      own.setDrawRange(0, this._tpl.inkIndices);
      const ink = new SkinnedMesh(own, this._inkM);
      ink.bind(body.skeleton, body.bindMatrix);
      ink.frustumCulled = false;
      ink.renderOrder = ORDER.ink;
      body.parent?.add(ink);
    }
    this._turn.add(root);
    this.outer.add(this._turn);
    this.outer.visible = false;
    this._mixer = new AnimationMixer(root);
    _scene.add(this.outer);
  }

  /** Stands it where the batches would put the same body (`v.yaw` is the turn it wants, the pose's own). */
  place(v: CreatureView): void {
    this.outer.position.set(v.at.x, v.at.y, v.at.z);
    this.outer.rotation.set(0, 0, v.roll);
    this.outer.scale.set(v.wide, v.tall, v.deep);
    this._turn.quaternion.copy(this._q.setFromEuler(this._e.set(v.pitch, v.yaw, 0, 'YXZ')));
    this._body.color.setRGB(v.tint[0], v.tint[1], v.tint[2]);
    this._body.opacity = this._inkM.opacity = v.solid;
    this.outer.visible = true;
  }

  /** One frame of its clips. `phase` (0 to 1) puts it out of step with the rest of a crowd when a clip starts. The clip playing, seconds into it and how far through it are in `view`. */
  drive(i: DriveIn, dtS: number, phase: number): { clip: ClipName; clipS: number; phase: number } {
    const out = stepClip(this._state, i, dtS);
    this._state = out.state;
    if (out.started || !this._current) {
      const next = this._action(out.state.clip);
      if (next) {
        if (this._current && this._current !== next) this._current.fadeOut(CLIPS.fade);
        next.reset().fadeIn(CLIPS.fade).play();
        if (!ONCE.includes(out.state.clip)) next.time = phase * next.getClip().duration;
        this._current = next;
      }
    }
    if (this._current) this._current.timeScale = out.rate;
    this._mixer.update(dtS);
    const dur = this._current?.getClip().duration ?? 1;
    this.view.clip = out.state.clip;
    this.view.clipS = out.state.ageS;
    this.view.phase = this._current ? (this._current.time / dur) % 1 : 0;
    return this.view;
  }

  /** What `drive` last said (reused). */
  readonly view: { clip: ClipName; clipS: number; phase: number } = {
    clip: 'idle',
    clipS: 0,
    phase: 0,
  };

  private _action(name: ClipName): AnimationAction | null {
    let a = this._actions.get(name);
    if (!a) {
      const got = resolveClip(name, (c) => this._tpl.clips.has(c));
      const clip = got && this._tpl.clips.get(got);
      if (!clip) return null;
      a = this._mixer.clipAction(clip);
      const once = ONCE.includes(name);
      a.setLoop(once ? LoopOnce : LoopRepeat, once ? 1 : Infinity);
      a.clampWhenFinished = once;
      this._actions.set(name, a);
    }
    return a;
  }

  /** Leaves the stage for a frame. */
  hide(): void {
    this.outer.visible = false;
    this.owner = null;
  }

  /** Forgets its clips so the next body to stand here starts from rest. */
  free(): void {
    this.hide();
    this._mixer.stopAllAction();
    this._current = null;
    this._state = startFor(this._tpl.clips.has('pop'));
  }

  destroy(): void {
    this.free();
    this._scene.remove(this.outer);
    this._body.dispose();
    this._inkM.dispose();
  }
}
