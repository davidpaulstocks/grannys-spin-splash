/** Which clip a skinned creature plays this frame (pure, unit-tested): a hit and a defeat are the body's own news, a walk is as quick as the ground it covers, a flier flaps, the rest stand and breathe. */

import { stepBoss, type BossDrive } from '../bossrig/bossClips';
import { CLIPS, type ClipName, type RigMotion } from './rigged.data';

export interface DriveIn {
  /** Sent flying: the game tumbles it, the clip is the limp flailing. */
  readonly flung: boolean;
  /** 0 to 1, falling: how fresh the last hit is. */
  readonly squash: number;
  /** Smoothed speed, px/s. */
  readonly speed: number;
  readonly motion: RigMotion;
  /** The creature is winding up a throw. */
  readonly attacking: boolean;
  /** It has taken a hit and is still standing: after the hit clip it reels (the dizzy clip). */
  readonly wounded?: boolean;
  /** A place's villain: he plays what his picture says he is at (`bossrig/bossClips.ts`). */
  readonly boss?: BossDrive | null;
}

export interface ClipState {
  readonly clip: ClipName;
  /** Seconds the clip has been the one playing. */
  readonly ageS: number;
  /** A hit has been taken and the squash has not died down since: one hit, one clip. */
  readonly armed: boolean;
}

export const START: ClipState = { clip: 'idle', ageS: 0, armed: true };

/** What a body starts as: one that comes out of the ground pops up first. */
export const startFor = (pops: boolean): ClipState =>
  pops ? { clip: 'pop', ageS: 0, armed: true } : START;

/** What plays in place of a clip the rig has not got (pure): the nearest of its kin. */
const KIN: Readonly<Record<ClipName, readonly ClipName[]>> = {
  run: ['walk', 'fly', 'idle'],
  walk: ['fly', 'idle'],
  fly: ['walk', 'idle'],
  dizzy: ['hit', 'idle'],
  hit: ['idle'],
  defeat: ['hit', 'idle'],
  attack: ['hit', 'idle'],
  pop: ['idle'],
  wind: ['attack', 'idle'],
  throw: ['attack', 'idle'],
  gloat: ['idle'],
  idle: [],
};
export function resolveClip(clip: ClipName, has: (c: ClipName) => boolean): ClipName | null {
  if (has(clip)) return clip;
  return KIN[clip].find(has) ?? null;
}

export interface ClipOut {
  readonly state: ClipState;
  /** The clip changed this frame: start it afresh. */
  readonly started: boolean;
  /** Playback rate of the clip. */
  readonly rate: number;
  /** Seconds into the clip it starts at, and whether it starts over when it is already the one playing. */
  readonly from?: number;
  readonly again?: boolean;
}

/** A walk's rate follows the speed it covers; anything else plays at its own pace. */
export function rateFor(clip: ClipName, speed: number): number {
  if (clip === 'run') return Math.min(1.6, Math.max(0.8, speed / (CLIPS.stridePx * 2.5)));
  if (clip !== 'walk') return 1;
  return Math.min(CLIPS.rateMax, Math.max(CLIPS.rateMin, speed / CLIPS.stridePx));
}

/** The clip a body would be in with nothing special happening. */
export function locomotion(i: DriveIn): ClipName {
  if (i.motion === 'fly') return 'fly';
  if (i.speed > CLIPS.runAt) return 'run';
  return i.speed > CLIPS.still ? 'walk' : 'idle';
}

/** One frame on. */
export function stepClip(s: ClipState, i: DriveIn, dtS: number): ClipOut {
  if (i.boss) return stepBoss(s, i.boss, i.squash, dtS);
  const armed = s.armed || i.squash < CLIPS.hitRearm;
  const age = s.ageS + dtS;
  const pick = (clip: ClipName, keepArmed: boolean): ClipOut => {
    const started = clip !== s.clip;
    return {
      state: { clip, ageS: started ? 0 : age, armed: keepArmed },
      started,
      rate: rateFor(clip, i.speed),
    };
  };
  if (i.flung) return pick('defeat', armed);
  // A one-shot holds the body until it has played.
  const holding =
    (s.clip === 'hit' && age < CLIPS.hitS) ||
    (s.clip === 'attack' && age < CLIPS.attackS) ||
    (s.clip === 'pop' && age < CLIPS.popS) ||
    (s.clip === 'dizzy' && age < CLIPS.dizzyS);
  if (s.clip === 'defeat') return pick(locomotion(i), armed);
  const fresh = armed && i.squash > CLIPS.hitOn;
  if (fresh) return pick('hit', false);
  if (holding) return pick(s.clip, armed);
  if (s.clip === 'hit' && i.wounded && !i.attacking) return pick('dizzy', armed);
  if (i.attacking) return pick('attack', armed);
  return pick(locomotion(i), armed);
}
