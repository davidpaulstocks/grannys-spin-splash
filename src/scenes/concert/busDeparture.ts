/** The Concert hands over to the tour bus: the bank is saved, play is carried on for Poki, and the bus overlay opens on top. */

import type Phaser from 'phaser';

import { busRode } from '../../systems/funnel';
import { TOUR_BUS_SCENE } from './bus.data';
import type { ConcertBank } from './ConcertBank';
import type { ConcertRun } from './concertFrame';
import { carryPlay } from './playCarry';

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
  carryPlay(run); // play goes on across the hand-over: Poki hears no stop (only an ad or a pause stops it)
  busRode(run.placeId);
  const data: TourBusData = { fromId: run.placeId };
  scene.scene.launch(TOUR_BUS_SCENE, data);
}
