/** Pure boss rules (unit-tested): phases, the weak point, attack choice and missile launch angles. */

import {
  BOSS_DEFS,
  BOSS_INTRO_MS,
  BOSS_HP_PER_ROUND,
  BOSS_MERCY_FLOOR,
  BOSS_MERCY_PER_TRY,
  type AttackId,
  type BossAttack,
  type BossDefRow,
  type BossPhase,
} from './boss.data';
import type { Rng } from './behaviours';

/** The boss met in `round` (0-based): the rows take turns. */
export function bossForRound(round: number): BossDefRow {
  const row = BOSS_DEFS[round % BOSS_DEFS.length];
  if (!row) throw new Error('No boss rows');
  return row;
}

/** Weak-point hits a boss of `round` has: more each lap; each time it has got away in a row, a quarter fewer (never under half). */
export function bossHp(row: BossDefRow, round: number, tries = 0): number {
  const full = row.hp + BOSS_HP_PER_ROUND * round;
  return Math.max(1, Math.round(full * Math.max(BOSS_MERCY_FLOOR, 1 - BOSS_MERCY_PER_TRY * tries)));
}

/** How far down to his place he is `ms` into his entrance (0 above the stage, 1 there; a small bounce after). */
export function introDrop(ms: number): number {
  const land = BOSS_INTRO_MS * 0.55;
  if (ms < land) return 1 - Math.pow(1 - ms / land, 3);
  return 1 + 0.05 * Math.sin((ms - land) * 0.02) * Math.max(0, 1 - ms / BOSS_INTRO_MS);
}

/** The phase (0-based) for `hp` of `maxHp` left. */
export function phaseIndex(hp: number, maxHp: number, phases: readonly BossPhase[]): number {
  const share = maxHp > 0 ? hp / maxHp : 0;
  let idx = 0;
  phases.forEach((p, i) => {
    if (share <= p.fromShare && p.fromShare < 1) idx = i;
  });
  return idx;
}

/** The weak point's place for a body centred at (x, y) of picture size `size`. */
export function weakPoint(
  row: BossDefRow,
  x: number,
  y: number,
  size: number,
): { x: number; y: number; r: number } {
  return { x: x + row.weak.x * size, y: y + row.weak.y * size, r: row.weak.r * size };
}

/** Whether a shot landing at (px, py) is on the weak point (a little generous). */
export function onWeakPoint(
  wp: { x: number; y: number; r: number },
  px: number,
  py: number,
  slack = 1,
): boolean {
  return Math.hypot(px - wp.x, py - wp.y) <= wp.r * slack;
}

/** The next attack of a phase, never the same twice in a row when it has a choice. */
export function pickAttack(phase: BossPhase, last: AttackId | null, rng: Rng): BossAttack {
  const choices = phase.attacks.filter((a) => a.id !== last);
  const pool = choices.length > 0 ? choices : phase.attacks;
  const pick = pool[Math.floor(rng() * pool.length)] ?? phase.attacks[0];
  if (!pick) throw new Error('A phase has no attacks');
  return pick;
}

export interface MissileLaunch {
  readonly x: number;
  readonly y: number;
  readonly vx: number;
  readonly vy: number;
  /** Seconds after the attack's tell ends that it leaves. */
  readonly delayS: number;
}

export interface LaunchField {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}

/** Where each missile of `attack` starts and how it moves, from a boss at (bx, by) aiming at (tx, ty). */
export function launchesFor(
  attack: BossAttack,
  bx: number,
  by: number,
  tx: number,
  ty: number,
  field: LaunchField,
  rng: Rng,
): MissileLaunch[] {
  const out: MissileLaunch[] = [];
  const n = attack.count;
  for (let i = 0; i < n; i++) {
    switch (attack.id) {
      case 'volley': {
        const a = Math.atan2(ty - by, tx - bx) + (rng() - 0.5) * 0.12;
        out.push({
          x: bx,
          y: by,
          vx: Math.cos(a) * attack.speed,
          vy: Math.sin(a) * attack.speed,
          delayS: i * 0.18,
        });
        break;
      }
      case 'fan': {
        const spread = 1.1;
        const a = Math.PI / 2 + (n === 1 ? 0 : (i / (n - 1) - 0.5) * spread);
        out.push({
          x: bx,
          y: by,
          vx: Math.cos(a) * attack.speed,
          vy: Math.sin(a) * attack.speed,
          delayS: 0,
        });
        break;
      }
      case 'rain': {
        const x = field.left + (field.right - field.left) * (0.08 + 0.84 * rng());
        out.push({ x, y: field.top - 30, vx: 0, vy: attack.speed, delayS: i * 0.22 });
        break;
      }
      case 'ring': {
        const a = (i / n) * Math.PI * 2 + 0.3;
        out.push({
          x: bx,
          y: by,
          vx: Math.cos(a) * attack.speed,
          vy: Math.sin(a) * attack.speed,
          delayS: 0,
        });
        break;
      }
    }
  }
  return out;
}

/** The point on segment (ax, ay)-(bx, by) nearest to (px, py). */
export function closestOnSegment(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  px: number,
  py: number,
): { x: number; y: number } {
  const dx = bx - ax;
  const dy = by - ay;
  const len2 = dx * dx + dy * dy;
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2));
  return { x: ax + dx * t, y: ay + dy * t };
}
