/**
 * Chain Splash as pure rules (unit-tested; docs/CARNIVAL_VERB_DESIGN.md idea 1). One bomb soaks one
 * creature; a soaked creature bursts into a splash of its own, a beat later, that soaks the ones its
 * ring touches; they burst in turn. The book keeps which burst belongs to which shot's chain, what
 * bursts when, and when a chain is over. Nothing here is ever a penalty.
 */

import { swarmCtx } from '../waves/openingSwarm';
import { SWARM, SWARM_ON } from '../waves/swarm.data';
import { levelCapBonus, levelReach } from '../level/levelState';
import { bandReachMul } from '../bandpower/perkState';
import { CHAIN } from './chain.data';
import { first10CapBonus, first10ReachMul } from '../first10/first10State';

/** A creature a splash could soak: its centre and hit radius. */
export interface Spot {
  readonly id: number;
  readonly x: number;
  readonly y: number;
  readonly r: number;
}

/** A splash waiting for its moment. */
export interface Ripple {
  readonly at: number;
  readonly x: number;
  readonly y: number;
  readonly reach: number;
  readonly chain: number;
}

/** A chain that has run out: how many burst, and where the last one was. */
export interface ChainEnd {
  readonly links: number;
  readonly x: number;
  readonly y: number;
}

/** How far a burst creature drawn `size` px across splashes, from its centre, px. */
export function reachOf(size: number, portrait: boolean): number {
  const base = (size * CHAIN.reachShare + CHAIN.reachPx) * (portrait ? CHAIN.portraitScale : 1);
  return base * levelReach() * bandReachMul() * first10ReachMul();
}

/** The most pops one shot's chain can reach in an upright or a sideways view. */
export function maxLinksFor(portrait: boolean): number {
  const base = portrait ? CHAIN.maxLinks.portrait : CHAIN.maxLinks.landscape;
  // The swarm's one extra link (a slow phone keeps the old cap), plus the level's.
  return (
    (SWARM_ON && !swarmCtx().light ? base + SWARM.capBonus : base) +
    levelCapBonus() +
    first10CapBonus()
  );
}

/** The creatures a splash of `reach` at (x, y) soaks: every one whose body the ring touches, nearest first. */
export function soaked<T extends Spot>(
  x: number,
  y: number,
  reach: number,
  spots: readonly T[],
): T[] {
  return spots
    .map((s) => ({ s, gap: Math.hypot(s.x - x, s.y - y) - s.r }))
    .filter((e) => e.gap <= reach)
    .sort((a, b) => a.gap - b.gap)
    .map((e) => e.s);
}

/** The extra gold of link `n` (the shot's own pop is link 1 and pays nothing extra). */
export function linkGold(n: number): number {
  return n < 2 ? 0 : CHAIN.linkGold * n;
}

interface Chain {
  links: number;
  x: number;
  y: number;
  lastAt: number;
  ripples: number;
}

export class ChainBook {
  private _nextChain = 1;

  /** `_cap` is the most links a chain may reach (the view's: `maxLinksFor`), or a way to read it as it grows (LEVEL). */
  constructor(private readonly _cap: number | (() => number) = CHAIN.maxLinks.landscape) {}

  private readonly _chains = new Map<number, Chain>();
  private _ripples: Ripple[] = [];
  /** Creatures a ripple has soaked and that may yet burst: id to the chain and the moment. */
  private readonly _owed = new Map<number, { chain: number; at: number }>();

  /**
   * Creature `id` burst at (x, y): the next link of the chain that soaked it, or the first of a new
   * one. Its own splash (of `reach`) is booked a beat later unless the chain is at its cap.
   */
  burst(
    id: number,
    x: number,
    y: number,
    reach: number,
    now: number,
  ): { chain: number; link: number } {
    const owed = this._owed.get(id);
    this._owed.delete(id);
    const chain = owed?.chain ?? this._nextChain++;
    const c = this._chains.get(chain) ?? { links: 0, x, y, lastAt: now, ripples: 0 };
    c.links++;
    c.x = x;
    c.y = y;
    c.lastAt = now;
    this._chains.set(chain, c);
    if (c.links < (typeof this._cap === 'number' ? this._cap : this._cap())) {
      this._ripples.push({ at: now + CHAIN.linkDelayMs, x, y, reach, chain });
      c.ripples++;
    }
    return { chain, link: c.links };
  }

  /** The splashes whose moment has come, oldest first (each is handed out once). */
  due(now: number): Ripple[] {
    const out = this._ripples.filter((r) => r.at <= now).sort((a, b) => a.at - b.at);
    if (out.length === 0) return out;
    this._ripples = this._ripples.filter((r) => r.at > now);
    for (const r of out) {
      const c = this._chains.get(r.chain);
      if (c) c.ripples--;
    }
    return out;
  }

  /** A ripple of `chain` soaked these creatures: any that bursts is its next link (the first chain to soak one keeps it). */
  soakedBy(chain: number, ids: readonly number[], now: number): void {
    for (const id of ids) if (!this._owed.has(id)) this._owed.set(id, { chain, at: now });
  }

  /** The chains that are over (no splash waiting, nobody soaked still to burst), each returned once. */
  ended(now: number): ChainEnd[] {
    for (const [id, o] of this._owed) if (now - o.at > CHAIN.settleMs) this._owed.delete(id);
    const waiting = new Set([...this._owed.values()].map((o) => o.chain));
    const out: ChainEnd[] = [];
    for (const [id, c] of this._chains) {
      if (c.ripples > 0 || waiting.has(id) || now - c.lastAt < CHAIN.linkDelayMs) continue;
      out.push({ links: c.links, x: c.x, y: c.y });
      this._chains.delete(id);
    }
    return out;
  }

  /** How many links chain `chain` has so far (0 when it is over or unknown). */
  linksOf(chain: number): number {
    return this._chains.get(chain)?.links ?? 0;
  }

  /** Chains still running (for tests and the debug read-out). */
  get open(): number {
    return this._chains.size;
  }
}
