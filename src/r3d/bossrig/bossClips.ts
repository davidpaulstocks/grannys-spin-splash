/** Which clip a villain's body plays, and how it is held on the stage (pure, unit-tested): the fight's own pictures say what he is at, his body acts it out. */

import type { Face } from '../creatures/cast.data';
import type { ClipOut, ClipState } from '../rigged/clipRules';
import type { PoseIn, PoseOut } from '../rigged/rigPose';
import { CLIPS, type ClipName } from '../rigged/rigged.data';
import { BOSS_CLIP } from './bossB.data';
import { isLaughing, isWinding } from './bossSeam';

export interface BossDrive {
  readonly face: Face;
  /** He is laughing at Granny. */
  readonly taunting: boolean;
}

/** What he is at: his picture's say, but a wind-up the fight has begun stands however his warning blinks. */
export function driveOf(face: Face, who: object | null): BossDrive {
  return { face: face !== 'sad' && isWinding(who) ? 'wind' : face, taunting: isLaughing(who) };
}

/** One frame on: beaten beats a fresh hit beats the wind-up, which ends in a throw; between those he gloats, reels or menaces. */
export function stepBoss(s: ClipState, b: BossDrive, squash: number, dtS: number): ClipOut {
  const armed = s.armed || squash < CLIPS.hitRearm;
  const age = s.ageS + dtS;
  const pick = (clip: ClipName, keep: boolean): ClipOut => {
    const started = clip !== s.clip;
    return { state: { clip, ageS: started ? 0 : age, armed: keep }, started, rate: 1 };
  };
  if (b.face === 'sad') return pick('defeat', armed);
  if (armed && squash > CLIPS.hitOn) return pick('hit', false);
  if (s.clip === 'hit' && age < BOSS_CLIP.hitS) return pick('hit', armed);
  if (b.face === 'wind') return pick('attack', armed);
  if (s.clip === 'attack' || (s.clip === 'throw' && age < BOSS_CLIP.throwS))
    return pick('throw', armed);
  if (b.taunting) return pick('gloat', armed);
  return pick(b.face === 'hit' ? 'dizzy' : 'idle', armed);
}

/** Fills `o`: his clips hold all the drama, so the stage only turns him a little, and hardly at all while he throws. */
export function bossPose(i: PoseIn, o: PoseOut): PoseOut {
  const yaw = Math.min(BOSS_CLIP.maxYaw, Math.max(-BOSS_CLIP.maxYaw, i.yaw));
  o.yaw = yaw * (i.clip === 'attack' || i.clip === 'throw' ? BOSS_CLIP.facing : 1);
  o.pitch = i.pitch;
  o.roll = i.roll;
  o.sx = o.sy = o.sz = 1;
  return o;
}
