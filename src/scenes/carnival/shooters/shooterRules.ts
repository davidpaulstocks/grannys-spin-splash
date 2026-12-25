/** Pure rules of the angry creatures (unit-tested): the tier, who is angry, when an attack may start, and the balance model. */

import {
  FIRST_WAVE_GARDEN,
  FIRST_WAVE_GARDEN_NEWCOMER,
  FIRST_WAVE_LATER,
  GENTLE_GAP_SCALE,
  MERCY_S,
  SHOOTER_TIERS,
  WAVE_SETTLE_S,
  type ShooterTier,
} from './shooters.data';

/** The tier of world number `world` (1-based; past the table, its last row). */
export function shooterTier(world: number): ShooterTier {
  const row = SHOOTER_TIERS.find((t) => world <= t.upTo);
  return row ?? (SHOOTER_TIERS[SHOOTER_TIERS.length - 1] as ShooterTier);
}

/** A small, stable hash of two numbers into 0..1 (the same creature always gets the same answer in a world). */
export function hash01(a: number, b: number): number {
  let h = (Math.imul(a | 0, 0x9e3779b1) ^ Math.imul((b | 0) + 0x7f4a7c15, 0x85ebca6b)) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0;
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39) >>> 0;
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}

/** True when the creature with id `id` is angry in world `world` (about the tier's share of them). */
export function isAngry(id: number, world: number): boolean {
  return hash01(id, world * 7919) < shooterTier(world).share;
}

/** A seeded generator (mulberry32), so a world's gaps come out the same each time. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Ms until the next attack: a draw between the tier's gaps, longer under gentle mode. */
export function nextGapMs(tier: ShooterTier, gentle: boolean, rng: () => number): number {
  const s = tier.gapMinS + (tier.gapMaxS - tier.gapMinS) * Math.min(1, Math.max(0, rng()));
  return s * 1000 * (gentle ? GENTLE_GAP_SCALE : 1);
}

/** The first wave of a world that may have angry creatures. */
export function firstWave(world: number, newcomer: boolean): number {
  if (world > 1) return FIRST_WAVE_LATER;
  return newcomer ? FIRST_WAVE_GARDEN_NEWCOMER : FIRST_WAVE_GARDEN;
}

/** What the director reads of the game to decide whether creatures may be angry now. */
export interface ShooterView {
  readonly world: number;
  /** The wave on the director's count (1 is the world's first). */
  readonly wave: number;
  /** A FIRST TEN SECONDS opening ran this session. */
  readonly newcomer: boolean;
  readonly inWaves: boolean;
  /** The wave's own beat is its run. */
  readonly running: boolean;
  readonly runMs: number;
  readonly bossNear: boolean;
  readonly stageHeld: boolean;
  /** A knock-out, a pick, a level-up wash or a hit's breather holds them. */
  readonly held: boolean;
  readonly playing: boolean;
}

/** True while angry creatures may be marked and may aim (the wave is on and nothing holds the stage). */
export function angerAllowed(v: ShooterView): boolean {
  if (!v.playing || v.held || v.stageHeld || v.bossNear || !v.inWaves || !v.running) return false;
  return v.wave >= firstWave(v.world, v.newcomer);
}

/** What a new attack needs on top of `angerAllowed`. */
export interface AttackRoom {
  /** Creatures aiming or with a bomb in the air now (this director's own). */
  readonly attacking: number;
  /** Threats alive across the game: bombs in the air (shooters' and the rush's) plus creatures aiming. */
  readonly threats: number;
  readonly threatCap: number;
  readonly hitsInWorld: number;
  readonly runMs: number;
}

/** True when a new attack may start now. */
export function attackRoom(tier: ShooterTier, r: AttackRoom): boolean {
  if (r.runMs < WAVE_SETTLE_S * 1000) return false;
  if (r.hitsInWorld >= tier.maxHits) return false;
  if (r.attacking >= tier.maxAttacking) return false;
  return r.threats < r.threatCap;
}

/** How far along the aim line reaches (0 to 1) at share `u` of the aim, growing over `growShare` and easing out. */
export function aimReach(u: number, growShare: number): number {
  const k = Math.min(1, Math.max(0, u / Math.max(0.01, growShare)));
  return 1 - (1 - k) * (1 - k);
}

/** A player in the balance model. */
export interface PlayerModel {
  readonly reactionS: number;
  readonly shotEveryS: number;
  readonly hitRate: number;
}

/** Throws at one threat in a window: the first after the reaction, then one every `shotEveryS` until it closes. */
export function throwsIn(windowS: number, p: PlayerModel): number {
  if (p.hitRate <= 0 || windowS < p.reactionS) return 0;
  return 1 + Math.floor((windowS - p.reactionS) / p.shotEveryS);
}

export interface SimResult {
  readonly attacks: number;
  readonly hearts: number;
  /** Times (s) the hearts were lost. */
  readonly lostAt: readonly number[];
}

/**
 * The balance model: attacks start one gap apart (`maxAttacking` of them together, one bomb each); the
 * player throws at the creature while it aims and at the bomb while it flies (the last 0.2 s before the
 * hands is too late); a bomb that lands takes a heart unless Granny is still blinking from the last one,
 * and no more than the tier's cap in the world.
 */
export function simulateAttacks(
  tier: ShooterTier,
  p: PlayerModel,
  seconds: number,
  rng: () => number,
): SimResult {
  const lostAt: number[] = [];
  let t = 0;
  let attacks = 0;
  let lastLoss = -1e9;
  const landings: number[] = [];
  while (true) {
    t += nextGapMs(tier, false, rng) / 1000;
    if (t > seconds) break;
    for (let k = 0; k < tier.maxAttacking; k++) {
      attacks++;
      const aimTries = throwsIn(tier.telegraphS, p);
      const flyTries = throwsIn(tier.flightS - 0.2, p);
      let stopped = false;
      for (let i = 0; i < aimTries + flyTries && !stopped; i++) stopped = rng() < p.hitRate;
      if (!stopped) landings.push(t + tier.telegraphS + tier.flightS + k * 0.25);
    }
  }
  landings.sort((a, b) => a - b);
  for (const at of landings) {
    if (at > seconds || lostAt.length >= tier.maxHits) continue;
    if (at - lastLoss < MERCY_S) continue;
    lostAt.push(at);
    lastLoss = at;
  }
  return { attacks, hearts: lostAt.length, lostAt };
}
