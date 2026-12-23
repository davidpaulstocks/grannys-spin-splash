/** What the scene shows when a world is won: the end-of-place moment (factor `win`), or the FREE! screen it replaces (`?arm=win:off`). */

import type Phaser from 'phaser';

import { winOn } from '../../../systems/btFactors';
import type { CarnivalFx } from '../CarnivalFx';
import { FreedBeat } from '../freed/FreedBeat';
import { WinMoment } from './WinMoment';

/** The wrap-up of a won world, as the scene drives it. */
export interface WrapUp {
  active: boolean;
  /** Starts it for a round that won `gold`, with the next place's id (null at the journey's end). */
  show(gold: number, next: string | null): void;
  /** Returns true on the frame it is over. */
  update(dtMs: number): boolean;
  hide(): void;
  destroy(): void;
}

export function wrapUpFor(scene: Phaser.Scene, placeId: string, fx: () => CarnivalFx): WrapUp {
  return winOn() ? new WinMoment(scene, placeId) : new FreedBeat(scene, placeId, fx);
}
