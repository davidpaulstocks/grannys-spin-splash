/**
 * What the win moment asks of the wheel (kept out of `WinMoment.ts`): whether the wheel is the card,
 * the card itself with its sounds, what a press does to it, and the bookkeeping of a win.
 */

import type Phaser from 'phaser';

import { decideFlight } from '../../../slowfight/quickStart';
import { saveManager } from '../../../systems/SaveManager';
import { stickerNote } from '../progress/stickers/stickerSound';
import { UPLIFT_T0_MS, WHEEL_T0_MS, WIN_SKIP } from '../win/win.data';
import type { WinClock } from '../win/winRules';
import { winSound } from '../win/winSound';
import type { Rect } from '../win/winLayout';
import { keptChoice, won } from './wheelState';
import { wheelOn } from './wheelArm';
import { pressTarget } from './wheelFrame';
import { upliftOn } from './wheelUplift';
import type { EarnedSpin } from './spin/EarnedSpin';
import { heldClock } from './spin/SpinRun';
import { WheelShow } from './WheelShow';
import { makeWheelCard, type WheelCardLike } from './wheelMake';
import { wheelTimes } from './wheelUplift';

/** The notes a peg tick climbs through (degrees of the band's scale). */
const TICK_DEGREES = 7;

/** When the wheel's clock starts on the moment's: the end of the freed beat. */
const t0 = (): number => (upliftOn() ? UPLIFT_T0_MS : WHEEL_T0_MS);

/** Builds the wheel card for the place just freed, or null (the painted card then plays as before). */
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

/** The earned spin of the wheel that is the card, or null. */
export const earnedOf = (card: unknown): EarnedSpin | null => (card instanceof WheelShow ? card.earned : null);

/** Moves the moment's clock on by `dtMs`: it waits at the end of the spin while an earned wheel is up (that runs on its own clock), and goes on from there when the wheel has landed with no reveal to play. */
export function stepWheel(c: WinClock, dtMs: number, card: unknown): void {
  const e = c.skippedAt === null ? earnedOf(card) : null;
  const { idleMs, spinMs } = wheelTimes();
  c.t = e ? heldClock(c.t, dtMs, t0() + idleMs + spinMs, e.open) : c.t + dtMs;
}

/** The reveal has handed over: the next world begins now. */
export const wheelOver = (card: unknown): boolean => earnedOf(card)?.over ?? false;

/** A press while the wheel is the card: the pull (idle: the spin starts), then the landing; false when there is nothing left to hurry and the moment should skip. An earned wheel hears its own presses; before it is up a press only brings it sooner, so nobody skips past the spin. */
export function wheelPress(c: WinClock, card: unknown): boolean {
  if (!c.wheel || c.skippedAt !== null) return false;
  const e = earnedOf(card);
  if (e && !e.open) {
    if (c.t >= WIN_SKIP.guardMs) c.t = Math.max(c.t, t0());
    return true;
  }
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
