/** "Splash everything" (pure): which targets look grumpy, what a splash on any of them pays, and that it never costs. */

import { goldFor } from './carnivalRules';
import {
  PURSE_KINDS,
  SINGER_HIT_GOLD,
  SOAK_HIT_GOLD,
  THREAT_FIX_BONUS,
  THREAT_KINDS,
} from './splash.data';
import type { Quality } from './reactions.data';
import { goldScaleFor } from './reactions';
import type { TargetKind } from './targets.data';

export type MarkIcon = 'purse' | 'muted' | 'none';

/** True for a target that looks grumpy (it steals or silences if ignored; a splash fixes it). */
export function isThreat(kind: TargetKind, boss = false): boolean {
  return boss || THREAT_KINDS.includes(kind);
}

/** The picture over a grumpy target's head: what it threatens. With hearts on nothing takes coins, so nothing wears the purse. */
export function markIcon(kind: TargetKind, boss = false, heartsOn = false): MarkIcon {
  if (!isThreat(kind, boss)) return 'none';
  if (boss || PURSE_KINDS.includes(kind)) return heartsOn ? 'none' : 'purse';
  return kind === 'blocker' ? 'muted' : 'none';
}

/** True for a friendly singer (a small note sparkles around it). */
export function isSinger(kind: TargetKind): boolean {
  return kind === 'singer';
}

/** What one splash that does not finish a target pays: a singer's note, else a small soak. Never negative. */
export function softHitGold(kind: TargetKind): number {
  return kind === 'singer' ? SINGER_HIT_GOLD : SOAK_HIT_GOLD;
}

/** What a splash on `kind` that finishes it pays, before the show's multipliers. Never negative. */
export function finishGold(base: number, kind: TargetKind, chain: number, q: Quality): number {
  const fix = isThreat(kind) ? THREAT_FIX_BONUS : 1;
  return Math.max(1, Math.round(goldFor(base, kind, chain, goldScaleFor(q)) * fix));
}

/** Whether a target's mark (ring, steam, bubble, sparkle) shows: only while it stands live on the wall, and never on a beaten boss (its hit points read 0 while it falls away and the cage is opened). */
export function markShown(alive: boolean, live: boolean, isBoss: boolean, hp: number): boolean {
  return alive && live && !(isBoss && hp <= 0);
}
