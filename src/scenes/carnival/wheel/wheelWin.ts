/**
 * What the win moment asks of the wheel (kept out of `WinMoment.ts`): whether the wheel is the card,
 * the card itself with its sounds, what a press does to it, and the bookkeeping of a win.
 */

import type Phaser from 'phaser';

import { decideFlight } from '../../../slowfight/quickStart';
import { saveManager } from '../../../systems/SaveManager';
import { stickerNote } from '../progress/stickers/stickerSound';
import { UPLIFT_T0_MS, WHEEL_T0_MS } from '../win/win.data';
import type { WinClock } from '../win/winRules';
import { winSound } from '../win/winSound';
import type { Rect } from '../win/winLayout';
import { keptChoice, won } from './wheelState';
import { wheelOn } from './wheelArm';
import { pressTarget } from './wheelFrame';
import { upliftOn } from './wheelUplift';
import { makeWheelCard, type WheelCardLike } from './wheelMake';
import { wheelTimes } from './wheelUplift';

/** The notes a peg tick climbs through (degrees of the band's scale). */
const TICK_DEGREES = 7;

/** Builds the wheel card for the place just freed, or null (the painted card then plays as before). */
/** When the wheel's clock starts on the moment's: the end of the freed beat. */
const t0 = (): number => (upliftOn() ? UPLIFT_T0_MS : WHEEL_T0_MS);

export function buildWheelCard(
  scene: Phaser.Scene,
  rect: Rect,
  depth: number,
  placeId: string,
  next: string | null,
  accent: () => void,
): WheelCardLike | null {
  if (!next || !wheelOn()) return null;
  const choice = keptChoice(placeId);
  if (!choice || choice.id !== next) return null;
  decideFlight(false);
  return makeWheelCard(scene, rect, depth, choice, placeId, t0(), {
    tick: (n) => stickerNote(1 + (n % TICK_DEGREES)),
    land: (gold) => {
      winSound.stamp();
      if (gold) accent();
    },
    fly: (ms) => winSound.whoosh(ms),
  });
}

/** A press while the wheel is the card: the pull (idle: the spin starts), then the landing; false when there is nothing left to hurry and the moment should skip. */
export function wheelPress(c: WinClock): boolean {
  if (!c.wheel || c.skippedAt !== null) return false;
  const wt = c.t - t0();
  if (wt < 0) return false;
  const target = pressTarget(wt, wheelTimes());
  if (target === null) return false;
  c.t = t0() + target;
  return true;
}

/** A place was won: the wheel's save is brought up to date (spins, the lap, the streak). */
export function wheelWon(placeId: string, clean: boolean): void {
  if (!wheelOn()) return;
  saveManager.save(won(saveManager.load(), placeId, clean));
}
