/** Pure rules for the band's mix (sound/): charges from soak, the room's arc from the share back, the accent limit. */

import type { CastMember } from '../restore.types';
import {
  ARC_CHORUS,
  ARC_FULL_BAND,
  ARC_PART_MAX,
  CHORUS_SOUND_MS,
  SOAK_CHARGE_CAP,
} from './sound.data';

/** A musician's fader: back is 1, a faded or hidden one 0, a soaking one its soak below the full tier. */
export function chargeFor(member: Pick<CastMember, 'state' | 'soak'>): number {
  if (member.state === 'back') return 1;
  if (member.state === 'hidden') return 0;
  return Math.min(SOAK_CHARGE_CAP, Math.max(0, member.soak));
}

/** Faders by seat, 0 for a seat no one holds; in the chorus everyone plays as if at full. */
export function chargesBySeat(
  members: readonly Pick<CastMember, 'seat' | 'state' | 'soak'>[],
  chorus: boolean,
): number[] {
  const out: number[] = [];
  for (const m of members) out[m.seat] = chorus ? 1 : chargeFor(m);
  for (let i = 0; i < out.length; i++) out[i] ??= 0;
  return out;
}

/** The share of the band that is back, 0 to 1 (0 for no band). */
export function shareBack(members: readonly Pick<CastMember, 'state'>[]): number {
  if (members.length === 0) return 0;
  return members.filter((m) => m.state === 'back').length / members.length;
}

/** The room's arc: it opens with the share back, then steps up for the full band and again for the chorus. */
export function roomArc(share: number, chorus: boolean): number {
  if (chorus) return ARC_CHORUS;
  if (share >= 1) return ARC_FULL_BAND;
  return Math.min(1, Math.max(0, share)) * ARC_PART_MAX;
}

/** True when an accent may sound now: `gapMs` has passed since the last (or none has played). */
export function accentAllowed(nowMs: number, lastMs: number | null, gapMs: number): boolean {
  return lastMs === null || nowMs - lastMs >= gapMs;
}

/** True while the chorus is sounding (it started at `startedMs`). */
export function chorusSounding(nowMs: number, startedMs: number | null): boolean {
  return startedMs !== null && nowMs - startedMs < CHORUS_SOUND_MS;
}
