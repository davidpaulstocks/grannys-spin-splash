/** Tells Poki which Garden was walked while the `gardenlen` arm is dealt (one line in `btHook.ts`); nothing at all otherwise. */

import type Phaser from 'phaser';

import { GARDENLEN_DEALT } from './gardenLen.data';
import { gardenLenMark } from './gardenLen';

export function attachGardenLen(scene: Phaser.Scene): void {
  if (!GARDENLEN_DEALT) return;
  const s = scene as unknown as { _placeId: string; _freed: { active: boolean } | null };
  gardenLenMark(s._placeId, 'start');
  const onUpdate = (): void => {
    if (!s._freed?.active) return;
    gardenLenMark(s._placeId, 'complete');
    scene.events.off('update', onUpdate);
  };
  scene.events.on('update', onUpdate);
  scene.events.once('shutdown', () => scene.events.off('update', onUpdate));
}
