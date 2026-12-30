/** Which model stands in for a picture, by the picture's key alone (pure, unit-tested). */

import { boss3dOn, isBossRig, readBossPicture } from '../rigged/boss/bossRig';
import { bossModelId } from './bossLook';
import { portraitsOn } from './portraits/portraitsFlag';
import { CREATURES, type CreatureId, type Face } from './cast.data';
import { isLoot } from './cast.loot.data';
import { unify3dOn } from './unify3d';

export interface Body {
  readonly id: CreatureId;
  readonly face: Face;
  readonly gold: boolean;
}

const BOSS_FACE: Readonly<Record<string, Face>> = {
  idle: 'ok',
  laugh: 'ok',
  windup: 'wind',
  hurt: 'hit',
  defeated: 'sad',
};

const known = (id: string): id is CreatureId =>
  Object.hasOwn(CREATURES, id) && (!isLoot(id) || unify3dOn());
const body = (id: string, face: Face = 'ok'): Body | null =>
  known(id) ? { id, face, gold: false } : null;

/** Reads a texture key: a visitor's, a regular's, a big surprise's, a singer's (weeping or not), the villain's four poses, the parade balloon's, or a golden copy of one. */
export function readKey(key: string): Body | null {
  const gold = /^golden(?::(.+):[^:]*|_painted_(.+))$/.exec(key);
  if (gold) {
    const of = gold[1] ? readKey(gold[1]) : body(gold[2] ?? '');
    return of && { ...of, gold: true };
  }
  if (key === 'bm-balloon') return body('bm_balloon');
  const leader = /^carn_leader_(sad_)?(.+)$/.exec(key);
  if (leader) return body(`singer_${leader[2] ?? ''}`, leader[1] ? 'sad' : 'ok');
  const own = /^(?:visitor|carn_reg|surp_big)_(.+?)(_flung)?$/.exec(key);
  if (!own) return null;
  if (key.startsWith('surp_big_') && !portraitsOn()) return null;
  const id = own[1] ?? '';
  const villain = /^(crow_bar)_(\w+)$/.exec(id);
  if (villain) {
    const face = BOSS_FACE[villain[2] ?? ''];
    return face ? body(bossModelId(), face) : null;
  }
  const boss = readBossPicture(id);
  if (boss) return boss3dOn() ? body(boss.id, BOSS_FACE[boss.pose]) : null;
  return body(id, own[2] ? 'hit' : 'ok');
}

/** Whether this model is a villain: the stage does not give its bodies up under him. */
export const isVillain = (id: string): boolean => id.startsWith('crow_bar') || isBossRig(id);

const read = new Map<string, Body | null>();

/** `readKey`, remembered: it is asked of every picture in the scene, every frame. */
export function bodyOf(key: string): Body | null {
  let b = read.get(key);
  if (b === undefined) read.set(key, (b = readKey(key)));
  return b;
}
