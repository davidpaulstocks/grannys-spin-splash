/** The level's rules (pure, unit-tested by `tests/unit/levelRules.test.ts`): the XP curve, the power held, the quota. */

import {
  CHAIN_LIFT_FROM_TIER,
  LEVEL_CURVE,
  LEVEL_LATE,
  LEVEL_ONE,
  LEVEL_QUOTA,
  LEVEL_STEPS,
  type LevelGift,
  type LevelPower,
} from './level.data';

/** The second of play the casual player reaches `level` at (level 1 at 0). */
export function reachSecond(level: number): number {
  if (level <= 1) return 0;
  const table = LEVEL_CURVE.reachS;
  const i = level - 2;
  if (i < table.length) return table[i] as number;
  let t = table[table.length - 1] as number;
  let gap = LEVEL_CURVE.afterS;
  for (let n = table.length; n <= i; n++) {
    t += gap;
    gap *= LEVEL_CURVE.growth;
  }
  return Math.round(t);
}

/** The pops (XP) it takes to reach `level` from nothing. */
export function xpFor(level: number): number {
  if (level <= 1) return 0;
  return Math.max(
    level - 1,
    Math.round((reachSecond(level) - LEVEL_CURVE.openS) * LEVEL_CURVE.popsPerS),
  );
}

/** The level `xp` pops earn. */
export function levelOf(xp: number): number {
  let l = 1;
  while (xpFor(l + 1) <= xp) l++;
  return l;
}

/** How full the bar is (0 to 1) at level `level` holding `xp`: full (1) while a level-up is owed. */
export function barShare(level: number, xp: number): number {
  const lo = xpFor(level);
  const hi = xpFor(level + 1);
  return Math.max(0, Math.min(1, (xp - lo) / Math.max(1, hi - lo)));
}

/** The XP the casual player holds `s` seconds into a session (the curve's model). */
export function casualXp(s: number): number {
  return Math.max(0, (s - LEVEL_CURVE.openS) * LEVEL_CURVE.popsPerS);
}

/** What the level-up to `level` gives (level 2 and on). */
export function giftOf(level: number): LevelGift {
  const step = LEVEL_STEPS[level - 2];
  if (step) return step.gift;
  const c = LEVEL_LATE.cycle;
  return c[(level - 2 - LEVEL_STEPS.length) % c.length] as LevelGift;
}

/** The power held at `level`: every step up to it, stacked; the late steps capped. */
export function powerAt(level: number): LevelPower {
  let p: LevelPower = LEVEL_ONE;
  for (let l = 2; l <= level; l++) {
    const step = LEVEL_STEPS[l - 2];
    if (step) {
      p = { ...p, ...step.set };
      continue;
    }
    const g = giftOf(l);
    const L = LEVEL_LATE;
    if (g === 'reload') p = { ...p, reload: Math.max(L.reloadMin, p.reload - L.reloadStep) };
    else if (g === 'reach') p = { ...p, reachMul: Math.min(L.reachMax, p.reachMul + L.reachStep) };
    else p = { ...p, size: Math.min(L.sizeMax, p.size + L.sizeStep) };
  }
  return p;
}

/** A power tier's spec, as `POWER_TIERS` holds it. */
export interface TierSpec {
  readonly size: number;
  readonly pierce: number;
  readonly ricochet: boolean;
  readonly interval: number;
}

/** A shot's spec: the level's floor, lifted for a moment by the tier (the chain's or the lend's). */
export function mergedSpec(p: LevelPower, t: TierSpec): TierSpec {
  return {
    size: Math.max(p.size, t.size),
    pierce: Math.max(p.pierce, t.pierce),
    ricochet: p.ricochet || t.ricochet,
    interval: Math.min(p.reload, t.interval),
  };
}

/** The tier under LEVEL: the lend's, or the chain's once it reaches the lift tier (no time tier: the level owns that). */
export function liftTier(lendTier: number, chainTier: number): number {
  return Math.max(lendTier, chainTier >= CHAIN_LIFT_FROM_TIER ? chainTier : 0);
}

/** A wave's quota at `level`. */
export function quotaAt(quota: number, level: number): number {
  const k = Math.min(LEVEL_QUOTA.max, 1 + LEVEL_QUOTA.perLevel * (level - 1));
  return Math.round(quota * k);
}

/** What the scene is doing, as far as a level-up's moment cares. */
export interface StageFlags {
  readonly play: boolean;
  readonly boss: boolean;
  readonly card: boolean;
  readonly coldOpen: boolean;
  readonly cage: boolean;
  readonly win: boolean;
}

/** A level-up's moment (the word and the wash) may play only on an open stage: no boss, card, cold open, cage finale or win. */
export function stageOpen(f: StageFlags): boolean {
  return f.play && !f.boss && !f.card && !f.coldOpen && !f.cage && !f.win;
}
