/** Which clip a villain's skeleton plays this frame, read from the painted pose the fight has put him in (pure, unit-tested): beaten, hit, winding up, throwing, laughing, woozy, walking, standing. */

import type { ClipOut, ClipState } from '../clipRules';
import { CLIPS, type ClipName } from '../rigged.data';
import { BOSS_CLIPS as B } from './boss3d.data';

export interface BossIn {
  /** The end of his picture's name: idle, windup, hurt, laugh or defeated. */
  readonly pose: string;
  /** 0 to 1, falling: how fresh the last hit is. */
  readonly squash: number;
  /** Speed across the screen, px a second. */
  readonly speed: number;
  readonly laughing: boolean;
  /** Nearly beaten: out on his feet whenever he is not attacking. */
  readonly worn: boolean;
}

export interface BossState extends ClipState {
  /** Seconds since the wind-up picture last showed, and whether a hit broke into a wind-up. */
  readonly sinceWind: number;
  readonly broken: boolean;
}

export const BOSS_START: BossState = {
  clip: 'idle',
  ageS: 0,
  armed: true,
  sinceWind: 99,
  broken: false,
};

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

/** One frame on. */
export function stepBoss(
  s: BossState,
  i: BossIn,
  dtS: number,
  t: { readonly throwFrom: number; readonly throwS: number; readonly goneS: number },
): ClipOut & { readonly state: BossState } {
  const armed = s.armed || i.squash < CLIPS.hitRearm;
  const sinceWind = i.pose === 'windup' ? 0 : s.sinceWind + dtS;
  const winding = sinceWind < B.windGap;
  const age = s.ageS + dtS;
  const pick = (clip: ClipName, more: Partial<BossState> = {}, from = 0, again = false) => {
    const started = again || clip !== s.clip;
    const rate = clip === 'walk' ? clamp(i.speed / B.stridePx, B.rate.min, B.rate.max) : 1;
    return {
      state: { clip, ageS: started ? 0 : age, armed, sinceWind, broken: false, ...more },
      started,
      rate,
      from,
      again,
    };
  };
  if (i.pose === 'defeated') return pick('defeat');
  const throwing = s.clip === 'throw' && age < t.throwS;
  // A hit never stops a throw, but once the thing has left his hand he reels as he would at rest.
  if (armed && i.squash > CLIPS.hitOn && !(throwing && age < t.goneS))
    return pick('hit', { armed: false, broken: winding || s.clip === 'wind' }, 0, true);
  if (s.clip === 'hit' && age < (s.broken ? B.hitWindS : B.hitS))
    return pick('hit', { broken: s.broken });
  if (winding) return pick('wind');
  if (s.clip === 'wind' || (s.broken && sinceWind < B.throwAfter))
    return pick('throw', {}, t.throwFrom);
  if (throwing) return pick('throw');
  if (i.worn) return pick('dizzy');
  if (i.laughing || i.pose === 'laugh') return pick('gloat');
  if (i.pose === 'hurt') return pick('dizzy');
  return pick(i.speed > B.walkAt ? 'walk' : 'idle');
}
