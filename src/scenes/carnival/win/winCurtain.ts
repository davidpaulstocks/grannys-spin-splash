/** The end of a place and the curtain: what the next world's stage needs is fetched behind the play, and the curtain draws shut over the flight into it. */

import type Phaser from 'phaser';

import { dioramaWanted } from '../../../r3d/diorama/dioramaFlag';
import { closeCurtain, prepareCurtain } from '../../../worldflash/stageCurtain';
import { stageCurtainOn } from '../../../worldflash/worldCurtain';

/** How long after this world's own late pictures were asked for the next stage's models are, ms: they have the line to themselves by then. */
const STAGE_AFTER_MS = 5000;

/** Asks for `next`'s models and paints its curtain in a quiet moment (or as this place is won, if that comes first). */
export function prefetchNextStage(scene: Phaser.Scene, next: string | null): void {
  if (!next || !stageCurtainOn() || !dioramaWanted(next)) return;
  scene.time.delayedCall(STAGE_AFTER_MS, () => {
    void prepareCurtain(next).catch(() => undefined);
    void import('../../../r3d/worlds/prefetchPlace')
      .then((m) => m.prefetchPlace(next))
      .catch((err: unknown) => console.warn('[r3d] next place not fetched ahead:', err));
  });
}

/** Draws the curtain over a flight of `ms` into `next`; false when nothing covers it (that world is a painting, and flies in as one). */
export const coversFlight = (next: string | null, ms: number): boolean =>
  !!next && stageCurtainOn() && closeCurtain(next, ms);
