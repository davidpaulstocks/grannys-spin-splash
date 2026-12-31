/** The way to what covers a change of world (`r3d/worlds/curtain/`): its code is fetched behind the play with the next world's own, 2.5 s into a world, so none of it is in the first download. */

import type Phaser from 'phaser';

import { polish2On } from '../polish2/polish2';
import { r3dAvailable } from '../r3d/r3dFlag';
import { featureOn } from '../systems/featureSwitch';
import { WORLDFLASH_ON } from './worldflash.data';

type Covers = typeof import('../r3d/worlds/curtain/covers');
let here: Covers | null = null;

/** Whether a change of world is covered at all, and whether by the theatre curtain. */
const coverOn = (): boolean => featureOn('worldflash', WORLDFLASH_ON) && r3dAvailable();
export const stageCurtainOn = (): boolean => polish2On('curtain') && coverOn();

/** Fetches them (nothing once they are here; what failed is asked for again). Never throws. */
export async function fetchCovers(): Promise<Covers | null> {
  if (!coverOn()) return null;
  return (here ??= await import('../r3d/worlds/curtain/covers').catch(() => null));
}

/** Paints the curtain for `next`, well ahead of the change. */
export const prepareCurtain = async (next: string): Promise<void> =>
  (await fetchCovers())?.prepareCurtain(next);

/** Draws it shut over a flight of `flightMs` into `next`; false when nothing covers it. */
export const closeCurtain = (next: string, flightMs: number): boolean =>
  here?.closeCurtain(next, flightMs) ?? false;

/** Covers a change to `nextId` if that world is on the stage; call it as the scene restarts. */
export function raiseWorldCurtain(nextId: string | null | undefined): void {
  if (!nextId || !coverOn()) return;
  if (stageCurtainOn()) here?.changeUnder(nextId);
  else here?.raiseCard(nextId);
}

/** A Carnival scene has just been built: it stands still while the curtain is shut over it. */
export const curtainOver = (scene: Phaser.Scene): void => here?.curtainOver(scene);
