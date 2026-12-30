/**
 * A target that takes more than one splash (owner: "you hit some characters multiple times and they
 * never die"): every splash that does not finish it pays, shows and sounds a step nearer, and the
 * last one sends it off the stage. One-hit targets pass straight through. Rules in `soakRules.ts`.
 */

import { afterBlow, hitfeelOn, inHit } from '../hitfeel/hitState';
import { lowFeel } from '../../../systems/feelTier';
import { splashDamage } from '../skill/skillHits';
import { view } from '../../../utils/view';
import type { HitCtx } from '../CarnivalHits';
import type { CarnivalTarget } from '../CarnivalTarget';
import type { Reaction } from '../reactions.data';
import type { FlightState } from '../targetFlight';
import { IMPACT_TINT } from './impact.data';
import { bonk } from './bonk';
import { floatPaid } from '../hitpay/hitPayRules';
import { askHitFreeze } from './hitFreeze';
import { SENDOFF, SOAK_GOLD } from './soak.data';
import {
  bonkStep,
  finalShare,
  hitBoost,
  sendOffFor,
  soakDrops,
  soakShare,
  softGold,
  type SendOff,
} from './soakRules';

/** The shards a shield throws as it breaks, and their colour. */
const SHELL_SHARDS = 14;
const SHELL_SILVER = 0xd8dee8;

const pan = (x: number): number =>
  Math.max(-1, Math.min(1, ((x - view.left) / view.width) * 2 - 1));
/** The splashes a target needs in all, and how many it has had. */
const total = (t: CarnivalTarget): number => t.maxHp + t.def.shield;
const taken = (t: CarnivalTarget): number => total(t) - Math.max(0, t.hp) - t.shield;

/** The multiple on the recoil of the splash about to land on `t` (1 for a one-hit target). */
export function boostOf(t: CarnivalTarget): number {
  return hitBoost(taken(t) + 1, total(t));
}

/** The share of its gold `t`'s send-off pays (the splashes before it have paid the rest). */
export function finalShareOf(t: CarnivalTarget): number {
  return finalShare(total(t));
}

/**
 * A splash landed on `t` and did not finish it (its hit points or shield are already taken down):
 * it pays its share, throws droplets, gets wetter, fills a drop of its row and sounds the next note
 * up. `clang` is a splash a shield took: the recoil and a gold ring are shown here.
 */
export function soakHit(
  c: HitCtx,
  t: CarnivalTarget,
  px: number,
  py: number,
  dx: number,
  dy: number,
  pay: (gold: number) => number,
  clang = false,
): void {
  const n = total(t);
  const k = taken(t);
  const share = soakShare(k, n);
  // A quick lob counts half a splash on a heavy creature, so it pays half a splash's share too
  // (never under the hit's own coins: `pay` raises it to them).
  const got = pay(Math.round(softGold(t.def.gold, n) * splashDamage(1, n, t.def.shield)));
  floatPaid(c.fx, px, py - 34, got);
  if (clang) {
    t.hitReact(dx, dy, false, hitBoost(k, n));
    c.fx.ring(px, py, 0.7, SOAK_GOLD);
    // The last of its shield: the shell shatters into silver (the row's shell bursts with it).
    if (t.shield <= 0) c.fx.splash(px, py, SHELL_SHARDS, 1.3, SHELL_SILVER);
  }
  if (!inHit()) c.fx.splash(px, py, soakDrops(share, false), 0.7 + 0.4 * share, IMPACT_TINT);
  c.fx.impact.soak.wet(t, share);
  c.fx.impact.soak.pips(t, k, n, t.def.shield);
  bonk(bonkStep(k, n), pan(px), false);
}

const plans = new WeakMap<CarnivalTarget, SendOff>();

/**
 * `t` has been finished. A target that took more than one splash gets its send-off: stars, rings and
 * water sized by how heavy it was, a longer hit-stop, the top note, its row filled gold. Returns the
 * exit it takes (null for a one-hit target, or one that keeps its own).
 */
export function sendOff(c: HitCtx, t: CarnivalTarget): Reaction | null {
  const n = total(t);
  if (n < 2 || t.def.kind === 'singer') return null;
  const s = sendOffFor(n, t.size, t.def.kind, t.def.behaviour, lowFeel());
  plans.set(t, s);
  const soak = c.fx.impact.soak;
  soak.wet(t, 1);
  soak.pips(t, n, n, t.def.shield);
  const { x, y } = t;
  afterBlow(c.fx, () => {
    soak.stars(x, y, s.stars, 0.8 + 0.6 * s.weight);
    c.fx.ring(x, y, s.ring, SOAK_GOLD);
    if (!hitfeelOn()) c.fx.splash(x, y, s.drops, 1.2 + 0.5 * s.weight, IMPACT_TINT);
  });
  if (s.bigKick) c.fx.kick(true);
  askHitFreeze(c.state, s.stopMs, c.now());
  bonk(bonkStep(n, n), pan(t.x), true);
  return s.reaction;
}

/** After `t` has popped: a sent-off body whirls right off the stage (never stopping at its edge), leaving a streak of stars. */
export function launch(c: HitCtx, t: CarnivalTarget): void {
  const s = plans.get(t);
  const f = t.flightVelocity as FlightState | null;
  if (!s || !f) return;
  // Slow enough to watch: an arc up and across the wider side of the stage (a cork goes straight up), whirling.
  const side = s.reaction === 'popup' ? 0 : t.x < view.centreX ? 1 : -1;
  f.vx = side * SENDOFF.speed * SENDOFF.across;
  f.vy = -SENDOFF.speed * (side === 0 ? SENDOFF.corkSpeed : SENDOFF.up);
  f.spin = Math.abs(f.spin) * s.spinMul * (side || 1);
  f.offstage = true;
  f.max = SENDOFF.flightS;
  t.onTrail = (x, y) => {
    c.fx.trail(x, y);
    c.fx.impact.soak.streak(x, y);
  };
}
