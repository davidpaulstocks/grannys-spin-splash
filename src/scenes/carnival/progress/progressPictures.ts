/**
 * The road's pictures and how they are fetched: a place shows its singer once freed and its villain
 * before (a place with no villain of its own shows its singer as a shadow); the welcome back also
 * draws the map card of the hop into the place and the bus. Pictures are decoded off the game's
 * thread; the welcome's go on the loader with the world's own, so they are in on its first frame.
 */

import type Phaser from 'phaser';

import { GUN_DEFS } from '../../../entities/gun/gun.data';
import { SPRITE_KEYS } from '../../../assets/keys';
import { addPictureDecoded } from '../../../utils/decodeAhead';
import { queuePicture } from '../../../utils/onDemandArt';
import { nextLauncherId } from '../prize/prizeRules';
import {
  BUS_PICTURE,
  journeyPicture,
  pencilPicture,
  placeAt,
  singerPicture,
  villainPicture,
  type Picture,
} from '../win/winKeys';
import type { StopRole } from './progressRules';

/** A place's villain, or its singer when it has no villain of its own (the Space Station). */
export function villainFace(index: number): Picture | null {
  const id = placeAt(index);
  if (!id) return null;
  return villainPicture(id) ?? singerPicture(id);
}

/** A place's singer. */
export function singerFace(index: number): Picture | null {
  const id = placeAt(index);
  return id ? singerPicture(id) : null;
}

/** The picture a stop wears: the singer behind Granny, the villain ahead of her. */
export function faceFor(index: number, role: StopRole): Picture | null {
  return role === 'done' || role === 'missed' ? singerFace(index) : villainFace(index);
}

/** What the rail and the road ahead at world `index` draw: the singers behind, the villains ahead. */
export function roadPictures(index: number, ahead: number): Picture[] {
  const out: Picture[] = [];
  const add = (p: Picture | null): void => {
    if (p && !out.some((q) => q.key === p.key)) out.push(p);
  };
  for (let i = Math.max(0, index - 1); i <= index; i++) add(singerFace(i));
  for (let i = index; i <= index + ahead; i++) add(villainFace(i));
  return out;
}

/** What the welcome back into world `index` draws besides: the card of the hop into it, and the bus. */
export function welcomePictures(index: number): Picture[] {
  if (index <= 0) return [];
  return [journeyPicture(index - 1), pencilPicture(index - 1), BUS_PICTURE];
}

/** The launcher the next padlock gives and its side picture (null when every launcher is owned). */
export function nextLauncherPicture(owned: readonly string[]): Picture | null {
  const id = nextLauncherId(
    owned,
    GUN_DEFS.map((g) => g.id),
  );
  return id ? { key: SPRITE_KEYS.gun(id), path: SPRITE_KEYS.gunPath(id) } : null;
}

/** Fetches pictures behind the play, decoded off the game's thread (the loader's way where it cannot). */
export function fetchRoadPictures(scene: Phaser.Scene, pics: readonly Picture[]): void {
  for (const p of pics)
    addPictureDecoded(scene, p.key, p.path, () => {
      if (!scene.sys.isActive()) return;
      queuePicture(scene, p.key, p.path);
      if (!scene.load.isLoading()) scene.load.start();
    });
}

/** Queues pictures on the scene's loader (call where the world's own art is queued, before its first frame). */
export function queueRoadPictures(scene: Phaser.Scene, pics: readonly Picture[]): void {
  for (const p of pics) queuePicture(scene, p.key, p.path);
}
