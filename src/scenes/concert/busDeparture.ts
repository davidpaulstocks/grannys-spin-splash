/** The Concert hands over to the tour bus: the bank is saved, Poki is told play has stopped, and the bus overlay opens on top. */

import type Phaser from 'phaser';

import { busRode } from '../../systems/funnel';
import { stopPlay } from '../show/showState';
import { TOUR_BUS_SCENE } from './bus.data';
import type { ConcertBank } from './ConcertBank';
import type { ConcertRun } from './concertFrame';

/** What the bus is told as it opens. */
export interface TourBusData {
  /** The place being left (already saved as complete). */
  readonly fromId: string;
}

/** Leaves the Concert of `run` by bus (once). */
export function leaveByBus(scene: Phaser.Scene, run: ConcertRun, bank: ConcertBank): void {
  if (run.leaving) return;
  run.leaving = true;
  bank.flush();
  stopPlay(run);
  busRode(run.placeId);
  const data: TourBusData = { fromId: run.placeId };
  scene.scene.launch(TOUR_BUS_SCENE, data);
}
