/** The way into play on a weak phone: whether the wheel plays at all at a launch, whether its aeroplane flies, and what one frame moves its clock by. */

import type Phaser from 'phaser';

import { LOW_POWER } from '../config';
import { gearNow } from '../slowgear/slowGear';
import { featureOn } from '../systems/featureSwitch';
import { lookFallen } from './fallen';
import { fpsOfLate } from './paintFall';
import { QUICKSTART_ON } from './slowfight.data';
import { momentStep, planeFlies } from './slowfightRules';
import { setWheelFlies } from './wheelFlight';

export const quickStartOn = (): boolean => featureOn('quickstart', QUICKSTART_ON);

/** A first-ever launch on a handheld goes straight to its first wave. */
export const skipsOpeningWheel = (): boolean => quickStartOn() && LOW_POWER;

/** Settled as a wheel is made, and kept to its end: whether this one ends with the flight over the map. */
export function decideFlight(launch: boolean): void {
  const facts = { handheld: LOW_POWER, launch, gear: gearNow(), fps: fpsOfLate() };
  setWheelFlies(!quickStartOn() || (!lookFallen() && planeFlies(facts)));
}

/** What this frame moves the moment's clock by. */
export const momentMs = (scene: Phaser.Scene, dtMs: number): number =>
  quickStartOn() ? momentStep(dtMs, scene.game?.loop?.rawDelta) : dtMs;
