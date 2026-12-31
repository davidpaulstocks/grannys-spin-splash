/** The weak-phone pass's rules (pure, unit-tested). */

import { MIN_BOSS_HP } from '../slowgear/gear.data';
import { gearAt } from '../slowgear/gearRules';
import { BITE, FALL, FLIGHT_MIN_FPS, MOMENT_FRAME_MS } from './slowfight.data';

/** What is watched in a fight for a safe moment to change gear. */
export interface FightRead {
  /** A boss is on the stage. */
  readonly boss: boolean;
  readonly phase: number;
  /** Granny's hearts (-1: none are counted). */
  readonly hearts: number;
}

/** Whether something just happened that covers a change of gear: he arrives, he changes phase, a heart is lost to him. */
export const fightBreak = (was: FightRead, is: FightRead): boolean =>
  is.boss && (!was.boss || is.phase > was.phase || (is.hearts >= 0 && is.hearts < was.hearts));

/** His health when a gear is engaged in the middle of the fight: the same share of a smaller whole, so the bar does not move. */
export function rescaledHp(
  hp: number,
  maxHp: number,
  from: number,
  to: number,
): { hp: number; maxHp: number } {
  const ratio = gearAt(to).bossHp / gearAt(from).bossHp;
  if (!(ratio < 1) || maxHp <= MIN_BOSS_HP || hp <= 0) return { hp, maxHp };
  const max = Math.max(MIN_BOSS_HP, Math.round(maxHp * ratio));
  return { hp: (hp / maxHp) * max, maxHp: max };
}

/** How many gears a crawl at `fps` takes at once. */
export const crawlSteps = (fps: number): number => (fps < BITE.deepFps ? 2 : 1);

/** The average frame rate of each wave, and whether the phone has been slow for long enough to be given the painted look. */
export class WaveFps {
  private _ms = 0;
  private _frames = 0;
  private _slow = 0;
  private _last = 0;
  private _world = 0;
  private _waves = 0;

  frame(dtMs: number, held: boolean): void {
    if (held || !(dtMs > 0) || dtMs > BITE.longestMs) return;
    this._ms += Math.min(dtMs, FALL.mostMs);
    this._frames++;
  }

  /** The wave is over: true when the phone should be given the painted look. `world`: which world built this session it was in; each is measured afresh, its first wave (and what came before it) left out. */
  waveOver(world = this._world): boolean {
    if (world !== this._world) {
      this._world = world;
      this._waves = this._slow = this._ms = this._frames = 0;
      return false; // the break before its first wave
    }
    if (this._ms < FALL.minMs) {
      this._ms = this._frames = 0;
      return false;
    }
    this._last = (this._frames * 1000) / this._ms;
    this._ms = this._frames = 0;
    if (world > 0 && ++this._waves <= FALL.skipWaves) return false;
    this._slow = this._last < FALL.slowFps ? this._slow + 1 : 0;
    return this._slow >= FALL.waves || this._last < FALL.hopelessFps;
  }

  /** The frame rate of the wave being played, or of the last one while there is too little of it (0: nothing measured). */
  get fps(): number {
    return this._ms >= FALL.minMs / 2 ? (this._frames * 1000) / this._ms : this._last;
  }
}

/** Whether the wheel ends with the aeroplane's flight over the map: not at a launch on a handheld, and not on a device that is slow. */
export function planeFlies(d: {
  handheld: boolean;
  launch: boolean;
  gear: number;
  fps: number;
}): boolean {
  if (d.handheld && d.launch) return false;
  return d.gear === 0 && !(d.fps > 0 && d.fps < FLIGHT_MIN_FPS);
}

/** What one frame moves the wheel's clock by: the time that really passed (the engine's own delta is smoothed, and stands almost still under five frames a second). */
export const momentStep = (dtMs: number, rawMs: number | undefined): number =>
  Math.max(dtMs, Math.min(MOMENT_FRAME_MS, rawMs ?? 0));
