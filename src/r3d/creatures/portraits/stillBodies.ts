/** A model stood in its two poses on the sheet its still is taken from: a plain one, or one frame of a skeleton's own clips. */

import { BufferGeometry, type Scene } from 'three';

import { BakedBatch } from '../../rigged/baked/BakedBatch';
import { BAKE } from '../../rigged/baked/baked.data';
import type { AnimOut } from '../../rigged/baked/BakedAnim';
import type { BakedRig } from '../../rigged/baked/bakeRig';
import { resolveClip } from '../../rigged/clipRules';
import type { ClipName } from '../../rigged/rigged.data';
import { CREATURES, type CreatureId, type CreatureKind } from '../cast.data';
import { CreatureBatch, type CreatureView } from '../CreatureBatch';
import type { CreatureShape } from '../creatureShape';
import { CREATURE_INK_PX } from '../creatures.data';
import { STILL, STILL_POSE } from './portraits.data';
import type { StillPose } from './stillSeam';

export interface OnSheet {
  /** Off the sheet, its shaders kept. */
  hide(): void;
  destroy(): void;
}

const POSES: readonly StillPose[] = ['still', 'splat'];
const SHEET = { width: POSES.length * STILL.inkAt * STILL.room, height: STILL.inkAt * STILL.room };

const viewOf = (pose: StillPose, i: number): CreatureView => {
  const size = 1 / STILL.room;
  const p = STILL_POSE[pose];
  return {
    at: { x: i + 0.5, y: 0.5, z: 0 },
    wide: size,
    tall: size,
    deep: size,
    yaw: p.yaw,
    pitch: p.pitch,
    roll: 0,
    swing: p.swing,
    face: pose === 'splat' ? 'hit' : 'ok',
    solid: 1,
    tint: [1, 1, 1],
  };
};

export function modelOnSheet(id: CreatureId, shape: CreatureShape, scene: Scene): OnSheet {
  const kind: CreatureKind = CREATURES[id];
  const batch = new CreatureBatch(kind, shape, scene, true);
  batch.begin(SHEET, CREATURE_INK_PX.near);
  POSES.forEach((pose, i) => batch.add(viewOf(pose, i)));
  batch.end();
  return { hide: () => clear(batch), destroy: () => batch.destroy() };
}

/** Which clip each pose is a frame of, and how far through it. */
const CLIP: Readonly<Record<StillPose, { clip: ClipName; at: number }>> = {
  still: { clip: 'walk', at: 0.2 },
  splat: { clip: 'hit', at: 0.35 },
};

/** The skeleton's points under a batch of its own: the stage's bodies go on using theirs. */
function own(g: BufferGeometry): BufferGeometry {
  const out = new BufferGeometry().setIndex(g.getIndex());
  for (const [name, a] of Object.entries(g.attributes)) out.setAttribute(name, a);
  out.setDrawRange(g.drawRange.start, g.drawRange.count);
  return out;
}

function frameOf(rig: BakedRig, pose: StillPose): AnimOut | null {
  const { clip, at } = CLIP[pose];
  const got = resolveClip(clip, (c) => rig.clips.has(c));
  const def = got && rig.clips.get(got);
  if (!got || !def) return null;
  const row = [def.start, def.len, def.duration * at * BAKE.fps, def.loop ? 1 : 0] as const;
  return { a: [...row], b: [...row], mix: 0, clip: got, clipS: 0, phase: at };
}

export function rigOnSheet(rig: BakedRig, scene: Scene): OnSheet {
  const batch = new BakedBatch({ ...rig, body: own(rig.body), ink: own(rig.ink) }, scene);
  batch.begin(SHEET, CREATURE_INK_PX.near);
  POSES.forEach((pose, i) => {
    const f = frameOf(rig, pose);
    if (f) batch.add(viewOf(pose, i), f);
  });
  batch.end();
  return { hide: () => clear(batch), destroy: () => batch.destroy() };
}

/** Nobody of `batch` is drawn any more. */
function clear(batch: CreatureBatch | BakedBatch): void {
  batch.begin(SHEET, 0);
  batch.end();
}
