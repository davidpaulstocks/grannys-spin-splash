/**
 * What a throw is worth (pure, unit-tested): a quick lob, a pulled throw or a PERFECT, and what each
 * does to the boss (with his guard up or open), to a creature and to the gold a boss hit pays.
 */

import { lobShare } from '../impact/dropRules';
import { lobFull } from '../rapidfire/rapidRules';
import { isReady } from '../rig/slingFeelRules';
import { GUARD, LOB_BOSS_GOLD, SHOT, SKILL_HP_SCALE } from './skill.data';

export type ShotKind = 'lob' | 'pull' | 'perfect';

/** One throw: its kind and the pull it was thrown with (0 to 1). */
export interface Shot {
  readonly kind: ShotKind;
  readonly power: number;
  /** A mouse's click (`deskclick/`): worth a pulled throw, counted as a tap. */
  readonly click?: boolean;
}

/** A quick tap or click. */
export const LOB: Shot = { kind: 'lob', power: SHOT.lobPower };

/** A drawn-back throw of `power`: a PERFECT when released on the ready ring. */
export function pulledShot(power: number): Shot {
  const p = Math.max(0, Math.min(1, power));
  return { kind: isReady(p) ? 'perfect' : 'pull', power: p };
}

/** A throw's strength against the boss before his guard: a lob's share, a pull's by its power, a PERFECT's bonus. */
export function shotStrength(shot: Shot): number {
  if (shot.kind === 'lob') return SHOT.lobBoss;
  if (shot.kind === 'perfect') return SHOT.perfect;
  return SHOT.pullMin + (SHOT.pullMax - SHOT.pullMin) * Math.max(0, Math.min(1, shot.power));
}

/** What a boss hit did: the damage, whether it counts as on the weak point, and whether his guard tinked it. */
export interface BossHit {
  readonly damage: number;
  readonly weak: boolean;
  readonly tink: boolean;
}

/**
 * A hit on the boss: `zone` is what the old rule gave (1 or 2 on the weak point, the body's share off
 * it); `open` is his weak point uncovered after an attack. A quick lob on the guarded boss tinks and
 * never counts as the weak point; a pulled throw cracks the guard, and pays more while he is open.
 * With no shot known (an older path) the old damage stands.
 */
export function bossHitFor(
  weak: boolean,
  zone: number,
  open: boolean,
  shot: Shot | null | undefined,
): BossHit {
  if (!shot) return { damage: zone, weak, tink: false };
  const base = zone * shotStrength(shot);
  if (shot.kind === 'lob') {
    return open
      ? { damage: base, weak, tink: false }
      : { damage: base * GUARD.tink, weak: false, tink: true };
  }
  return { damage: base * (open ? GUARD.openBonus : 1), weak, tink: false };
}

/**
 * A splash's damage on a creature that takes `total` splashes in all (`shield` of them a shield's): a lob
 * counts half on a heavy one, unless the launcher cuts, but never so little that lobs alone need more than
 * `LOB_SPLASH_MAX` splashes (`impact/dropRules.ts`).
 */
export function creatureDamage(
  base: number,
  total: number,
  shot: Shot | null | undefined,
  cut: number,
  shield = 0,
): number {
  if (!shot || shot.kind !== 'lob' || total <= 1 || cut > 0 || lobFull()) return base;
  return base * lobShare(SHOT.lobMultiHit, total - shield, shield);
}

/** How much one splash counts toward a swooper's cap (the same rule). */
export function swoopWeight(shot: Shot | null | undefined, cap: number, cut: number): number {
  return creatureDamage(1, cap, shot, cut);
}

/** The share of a weak-point hit's gold a boss hit pays: a lob's is smaller, a tink pays as the body does; `heavy` (a duel's open window) pays a tap in full. */
export function bossGoldScale(shot: Shot | null | undefined, heavy = false): number {
  return !heavy && shot?.kind === 'lob' ? LOB_BOSS_GOLD : 1;
}

/** A boss's hit points at journey place `index`, counted in full-pull hits (`SKILL_HP_SCALE`). */
export function scaledHp(hp: number, index: number): number {
  const k = SKILL_HP_SCALE.first + SKILL_HP_SCALE.perPlace * Math.max(0, index);
  return Math.max(1, Math.round(hp * k));
}
