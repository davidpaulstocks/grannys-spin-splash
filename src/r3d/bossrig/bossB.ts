/** Whether a picture is one of the two villains, and which pose it asks of his body (pure over its inputs, unit-tested). */

import { featureOn } from '../../systems/featureSwitch';
import type { Face } from '../creatures/cast.data';
import type { RigSpec } from '../rigged/rigArt.data';
import { riggedAsked } from '../rigged/riggedFlag';
import { BOSS3D_B_ON, BOSS3D_B_PARAMS, BOSS_RIG_B } from './bossB.data';

export interface BossRead {
  readonly spec: RigSpec;
  readonly face: Face;
}

const FACE: Readonly<Record<string, Face>> = {
  idle: 'ok',
  laugh: 'ok',
  windup: 'wind',
  hurt: 'hit',
  defeated: 'sad',
};

/** Reads a texture key (`visitor_jack_windup`); null for anyone else. */
export function readBoss(key: string): BossRead | null {
  const m = /^visitor_([a-z]+)_([a-z]+)$/.exec(key);
  const name = m?.[1] ?? '';
  const face = FACE[m?.[2] ?? ''];
  const rig = Object.hasOwn(BOSS_RIG_B, name) ? BOSS_RIG_B[name] : undefined;
  return rig && face ? { spec: { rig, motion: 'ground' }, face } : null;
}

export const boss3dBOn = (search?: string, links?: boolean): boolean =>
  BOSS3D_B_PARAMS.every((p) => featureOn(p, BOSS3D_B_ON, search, links));

let on: boolean | null = null;
const read = new Map<string, BossRead | null>();

/** `readBoss`, remembered (it is asked of every picture, every frame); null while the villains are painted. */
export function bossOf(key: string): BossRead | null {
  on ??= boss3dBOn();
  if (!on || !riggedAsked()) return null;
  let b = read.get(key);
  if (b === undefined) read.set(key, (b = readBoss(key)));
  return b;
}
