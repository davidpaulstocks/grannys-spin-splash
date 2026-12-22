/** Pure rules of a hit: how good it was, how much it takes, what it pays, how the target reacts. */

import {
  BULLSEYE_SHARE,
  CLEAN_SHARE,
  DAMAGE_BY_QUALITY,
  GOLD_BY_QUALITY,
  REACTIONS,
  type Quality,
  type Reaction,
} from './reactions.data';
import type { TargetKind } from './targets.data';

/** The quality of a hit `dist` px from a target's centre whose hit circle has radius `radius`. */
export function qualityOf(dist: number, radius: number): Quality {
  if (radius <= 0) return 'graze';
  const share = dist / radius;
  if (share <= BULLSEYE_SHARE) return 'bullseye';
  return share <= CLEAN_SHARE ? 'clean' : 'graze';
}

export function damageFor(quality: Quality): number {
  return DAMAGE_BY_QUALITY[quality];
}

export function goldScaleFor(quality: Quality): number {
  return GOLD_BY_QUALITY[quality];
}

/** The reaction for popping a `kind` with a hit of `quality`. */
export function reactionFor(kind: TargetKind, quality: Quality): Reaction {
  return REACTIONS[kind][quality];
}

/** True for a reaction in which the body flies off (it can knock others on the way). */
export function isFlight(reaction: Reaction): reaction is 'fling' | 'spinfly' | 'flip' {
  return reaction === 'fling' || reaction === 'spinfly' || reaction === 'flip';
}
