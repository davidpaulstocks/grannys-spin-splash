/** Which clip a skinned creature plays this frame (pure, unit-tested): a hit and a defeat are the body's own news, a walk is as quick as the ground it covers, a flier flaps, the rest stand and breathe. */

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
}

export interface ClipState {
  readonly clip: ClipName;
  /** Seconds the clip has been the one playing. */
  readonly ageS: number;
  /** A hit has been taken and the squash has not died down since: one hit, one clip. */
  readonly armed: boolean;
}

export const START: ClipState = { clip: 'idle', ageS: 0, armed: true };

export interface ClipOut {
  readonly state: ClipState;
  /** The clip changed this frame: start it afresh. */
  readonly started: boolean;
  /** Playback rate of the clip. */
  readonly rate: number;
}

/** A walk's rate follows the speed it covers; anything else plays at its own pace. */
export function rateFor(clip: ClipName, speed: number): number {
  if (clip !== 'walk') return 1;
  return Math.min(CLIPS.rateMax, Math.max(CLIPS.rateMin, speed / CLIPS.stridePx));
}

/** The clip a body would be in with nothing special happening. */
export function locomotion(i: DriveIn): ClipName {
  if (i.motion === 'fly') return 'fly';
  return i.speed > CLIPS.still ? 'walk' : 'idle';
}

/** One frame on. */
export function stepClip(s: ClipState, i: DriveIn, dtS: number): ClipOut {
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
    (s.clip === 'hit' && age < CLIPS.hitS) || (s.clip === 'attack' && age < CLIPS.attackS);
  if (s.clip === 'defeat') return pick(locomotion(i), armed);
  const fresh = armed && i.squash > CLIPS.hitOn;
  if (fresh) return pick('hit', false);
  if (holding) return pick(s.clip, armed);
  if (i.attacking) return pick('attack', armed);
  return pick(locomotion(i), armed);
}
