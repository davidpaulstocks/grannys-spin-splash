/**
 * The wheel's bookkeeping over the save (pure over `SaveData` in `chosenFor`, `started`, `won`; the
 * thin functions below read and write the save). The next world is chosen once, while a world plays,
 * and kept in `wheelNext`, so the spin only reveals it and a reload cannot re-roll. Laps: when all 25
 * worlds are freed the wheel refills for lap two.
 */

import { saveManager } from '../../../systems/SaveManager';
import type { SaveData, WheelNext } from '../../../types/save';
import { ALL_WORLDS, chooseNext, seededRng } from './chooser';
import { GOLD, WHEELS_WORLDS } from './wheel.data';
import { doneIds } from './stage';
import { wheelOn } from './wheelArm';

/** Freed in a row this session with no villain win; a gold show won resets it. In memory only. */
let streak = 0;

/** The streak, for tests. */
export const sessionStreak = (): number => streak;
export function resetSessionStreak(): void {
  streak = 0;
}

/** A multiplier of a gold show's pay. */
export const goldMultiplier = (): number => GOLD.goldMultiplier;

/** The ids the lap has freed, without `placeId` (the world being played counts as the one to come). */
function lapDone(save: SaveData, placeId: string): Set<string> {
  const done = doneIds(save);
  done.delete(placeId);
  return done;
}

/** True when a kept choice still stands for a world being played: made from it, and its world not freed in this lap. */
export function choiceStands(save: SaveData, placeId: string): boolean {
  const n = save.wheelNext;
  return !!n && n.from === placeId && !lapDone(save, placeId).has(n.id) && n.id !== placeId;
}

/** Chooses the next world for the one being played (or returns the kept choice). */
export function chosenFor(save: SaveData, placeId: string, seed: number): WheelNext {
  if (choiceStands(save, placeId) && save.wheelNext) return save.wheelNext;
  const done = lapDone(save, placeId);
  const spins = save.wheelSpins ?? 0;
  const started = new Set([...(save.wheelStarted ?? []), placeId]);
  for (const id of done) started.delete(id);
  const r = chooseNext({
    done,
    started,
    current: placeId,
    spins,
    streak,
    rng: seededRng(seed + spins * 7919),
  });
  return { id: r.id, from: r.from, gold: r.gold, ring: r.ring, spin: r.spin };
}

/** The next world after `placeId` under the wheel: chosen now if it has not been, and saved. */
export function nextWorldFor(placeId: string): string {
  const save = saveManager.load();
  if (choiceStands(save, placeId) && save.wheelNext) return save.wheelNext.id;
  const seed = save.experimentSeed || 1 + Math.floor(Math.random() * 0x7fffffff);
  const next = chosenFor(save, placeId, seed);
  saveManager.save({ ...save, wheelNext: next });
  return next.id;
}

/** The kept choice for the wheel to show (null when none stands for `placeId`). */
export function keptChoice(placeId: string): WheelNext | null {
  const save = saveManager.load();
  return choiceStands(save, placeId) ? (save.wheelNext ?? null) : null;
}

/** A world has begun: it is the current one, started in this lap; a choice that named it is used up and its golden show begins. */
export function started(save: SaveData, placeId: string): SaveData {
  const { wheelNext, wheelGoldWorld, ...rest } = save;
  const named = wheelNext?.id === placeId ? wheelNext : undefined;
  const gold = named ? (named.gold ? placeId : undefined) : wheelGoldWorld;
  const out: SaveData = {
    ...rest,
    wheelCurrent: placeId,
    wheelStarted: [...new Set([...(save.wheelStarted ?? []), placeId])],
  };
  if (wheelNext && !named) out.wheelNext = wheelNext;
  if (gold) out.wheelGoldWorld = gold;
  return out;
}

/** A world was won (`clean`: no villain win in it): the spin is counted, the lap turns over at 25, the streak counts, and the next choice turns golden at three. */
export function won(save: SaveData, placeId: string, clean: boolean): SaveData {
  const { wheelCurrent: _c, wheelDone: _d, wheelStarted: _s, ...rest } = save;
  const lap = save.wheelLap ?? 0;
  let done: readonly string[] = save.wheelDone ?? [];
  if (lap > 0) done = [...new Set([...done, placeId])];
  const albumFull = ALL_WORLDS.every(
    (id) => id === placeId || (save.carnivalFreed?.[id] ?? 0) > 0 || (save.showStars[id] ?? 0) >= 3,
  );
  const turned = lap > 0 ? done.length >= WHEELS_WORLDS : albumFull;
  streak = placeId === save.wheelGoldWorld ? 0 : clean ? streak + 1 : 0;
  const n = save.wheelNext;
  const golden =
    !!n && !n.gold && streak >= GOLD.streakForGold && (save.wheelSpins ?? 0) >= GOLD.fromSpin;
  const out: SaveData = {
    ...rest,
    wheelSpins: (save.wheelSpins ?? 0) + 1,
    wheelLap: turned ? lap + 1 : lap,
  };
  if (!turned) {
    if (lap > 0) out.wheelDone = done;
    if (save.wheelStarted) out.wheelStarted = save.wheelStarted;
  }
  if (n && golden)
    out.wheelNext = { ...n, gold: true, ring: n.ring.map((r) => ({ ...r, gold: r.id === n.id })) };
  return out;
}

/** The save with no kept choice. */
function withoutNext(save: SaveData): SaveData {
  const { wheelNext: _n, ...rest } = save;
  return rest;
}

/** The world to start a launch in under the wheel, and whether it shows the wheel first (a returning player whose last world is done). */
export function launchPlan(save: SaveData, seed: number): { place: string; spin: boolean } {
  const cur = save.wheelCurrent;
  if (cur && !doneIds(save).has(cur)) return { place: cur, spin: false };
  const from = [...doneIds(save)].pop() ?? 'garden';
  if (doneIds(save).size === 0) return { place: 'garden', spin: false };
  const n =
    save.wheelNext && !doneIds(save).has(save.wheelNext.id)
      ? save.wheelNext
      : chosenFor(withoutNext(save), from, seed);
  return { place: n.id, spin: true };
}

/** Whether the wheel plays this session at all (the arm and the win moment it lives in). */
export const wheelPlays = (): boolean => wheelOn();
