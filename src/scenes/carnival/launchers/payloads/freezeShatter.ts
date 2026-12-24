/**
 * A frozen creature shattered (phase 3, the freeze), for the scene's hit route (`sceneHosts.ts`
 * `routeBolt`, one hook): the next hit on a frozen creature lets it go from its ice, pays its gold a
 * second time, and sends shards to its neighbours (each a hit, so a frozen neighbour shatters in turn).
 * The shards on screen are `FreezeFx`'s, told through `shatterHooks`.
 */

import type { Bolt, Hittable } from '../../controls/fire.types';
import { floatPaid } from '../../hitpay/hitPayRules';
import { cleanOff, laterBolt, livePlain } from './areaHit';
import { isFrozen, setFrozen } from './creatureHold';
import { shardTargets } from './freeze';

/** Who draws the shards (set by `FreezeFx` while it lives). */
export const shatterHooks: {
  onShatter: ((x: number, y: number, to: readonly Hittable[]) => void) | null;
} = {
  onShatter: null,
};

/** What a shatter asks of the scene. */
export interface ShatterScene {
  hittables(): readonly Hittable[];
  /** Pays `gold` at (x, y) as every pay is paid (the scene's scales apply); returns what was paid. */
  pay(gold: number, x: number, y: number): number;
  float(x: number, y: number, str: string, colour?: string, big?: boolean): void;
  /** Hits `h` for bolt `b` (the scene's own hit route, so a frozen neighbour shatters too). */
  hit(h: Hittable, b: Bolt, off: number, x: number, y: number): void;
}

/** If creature `t` is frozen, lets it go and returns true (the hit about to land on it shatters it). */
export function takeFrozen(t: object): boolean {
  if (!isFrozen(t)) return false;
  setFrozen(t, false);
  return true;
}

/** The shatter of creature `t` (id `id`, gold `gold`, at (x, y)) hit by bolt `b`: its gold again and its shards. */
export function shatter(
  s: ShatterScene,
  t: { readonly x: number; readonly y: number; readonly size: number },
  id: number,
  gold: number,
  b: Bolt,
): void {
  floatPaid(s, t.x, t.y - t.size * 0.7, s.pay(gold, t.x, t.y), '#BFE6FF', true);
  const near = shardTargets(s.hittables().filter(livePlain), t.x, t.y, id);
  shatterHooks.onShatter?.(t.x, t.y, near);
  const shard = laterBolt(b);
  for (const h of near) {
    shard.angle = Math.atan2(h.y - t.y, h.x - t.x);
    shard.hits.clear();
    s.hit(h, shard, cleanOff(h.r), h.x, h.y);
  }
}
