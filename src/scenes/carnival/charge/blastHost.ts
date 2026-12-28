/**
 * The blast's effect on the scene: everything in its path (creatures, bunnies, balloons, coins, coin
 * thieves, boss bombs, props) pops as the wave reaches it, through the very route a bomb's hit takes, so
 * chains, perks, levels and pay all count it as a normal pop. The caged singer, the cage and the gong are
 * never touched; an open boss in the way has his shield knocked aside and loses a capped chunk of health.
 * Pay is scaled by `popPayScale` and the chain's growth is capped (`charge.data.ts`).
 */

import { LOW_POWER } from '../../../config';
import { lightFx } from '../../../systems/lightFx';
import type { Bolt, Hittable } from '../controls/fire.types';
import { withShot } from '../impact/hitFreeze';
import { routeBolt, type ScenePieces } from '../sceneHosts';
import { BLAST } from './charge.data';
import {
  chainAfter,
  pickPops,
  popPayScale,
  reachAlong,
  type BlastShape,
  type Pt,
} from './chargeRules';
import { knockShield } from './shieldKnock';

/** A blast to resolve: where from, which way, how big, and what the water can reach now. */
export interface BlastOrder {
  readonly muzzle: Pt;
  readonly angle: number;
  readonly shape: BlastShape;
  readonly things: readonly Hittable[];
  /** When its pops and the boss's hit land (a salvo's bombs); absent: as the wave reaches them. */
  readonly plan?: BlastPlan | undefined;
}

/** Given what will pop (nearest first) and the open boss in the way, says when each does, ms after the release (never out of order). */
export type BlastPlan = (
  hits: readonly { readonly x: number; readonly y: number; readonly at: number }[],
  boss: { readonly x: number; readonly y: number; readonly r: number; readonly at: number } | null,
) => { readonly pops: readonly number[]; readonly boss: number };

/** How far from a creature's centre the blast counts as landing (a clean hit, never a PERFECT). */
const CLEAN_OFF = 0.5;
const COIN_RAIN = 26;
const COIN_RAIN_LOW = 8;

/** Whether a blast may pop `h` (never the cage, the gong, the singer or the boss). */
export function canPop(p: ScenePieces, h: Hittable): boolean {
  if (h.kind === 'cage' || h.kind === 'gong') return false;
  if (h.kind !== 'target') return true;
  const t = p.field().list.find((q) => q.id === h.id);
  return !!t && !t.isBoss && t.def.kind !== 'singer' && t.state === 'live';
}

function fakeBolt(o: BlastOrder): Bolt {
  return {
    angle: o.angle,
    prevX: o.muzzle.x,
    prevY: o.muzzle.y,
    x: o.muzzle.x,
    y: o.muzzle.y,
    left: o.shape.length,
    perfect: false,
    press: false,
    size: 1.4,
    pierce: 0,
    ricochets: 0,
    shot: null,
    hits: new Set<number>(),
  } as unknown as Bolt;
}

/** A blast that is not a charge (GOLDEN FRENZY's throws): its own pop cap, pay per pop, chain growth, no boss. */
export interface BlastOpts {
  readonly max?: number;
  readonly payScale?: (i: number) => number;
  readonly chainAdd?: number;
  readonly boss?: boolean;
}

/** Pops `h` outright by a hit's own route at `scale` of its pay; returns the gold paid. */
export function popOne(p: ScenePieces, h: Hittable, o: BlastOrder, scale: number): number {
  const hits = p.hits();
  if (h.kind === 'target') {
    const t = p.field().list.find((q) => q.id === h.id);
    if (!t || t.state !== 'live') return 0;
    // The wave pops it outright, whatever its toughness or shield.
    t.shield = 0;
    t.hp = Math.min(t.hp, 0.001);
  }
  const before = p.state.gold;
  const was = hits.payScale;
  hits.payScale = was * scale;
  try {
    const off = h.kind === 'target' ? h.r * CLEAN_OFF : 0;
    withShot('none', () => routeBolt(p, h, fakeBolt(o), off, h.x, h.y));
  } finally {
    hits.payScale = was;
  }
  return Math.max(0, p.state.gold - before);
}

/** The boss when the blast reaches him: where he is and how far along. */
function bossInWay(
  p: ScenePieces,
  o: BlastOrder,
): { x: number; y: number; r: number; at: number } | null {
  const boss = p.boss();
  if (!boss || boss.beaten) return null;
  const { x, y, hitRadius: r } = boss.target;
  const at = reachAlong(x, y, r, o.muzzle, o.angle, o.shape);
  return at === null ? null : { x, y, r, at };
}

function hitBoss(p: ScenePieces, o: BlastOrder, at: number, planned?: number): void {
  const boss = p.boss();
  if (!boss) return;
  knockShield(BLAST.shieldKnockMs * o.shape.share);
  if (!boss.vulnerable) return;
  const delay = planned ?? BLAST.sweepLeadMs + (BLAST.sweepMs * at) / o.shape.length;
  p.scene.time.delayedCall(delay, () => {
    if (!boss.vulnerable) return;
    const w = boss.weakNow();
    const dx = Math.cos(o.angle);
    boss.hit(w.x, w.y, 1, boss.maxHp * o.shape.bossShare);
    boss.target.hitReact(dx, Math.sin(o.angle), true);
    boss.dmg.onHit(w.x, w.y, dx, true);
    p.fx().kick(true);
  });
}

/** Resolves blast `o`; `onPop` hears each pop's pay (for the stamp). Returns the number of things it will pop. */
export function runBlast(
  p: ScenePieces,
  o: BlastOrder,
  onPop: (gold: number) => void,
  opts: BlastOpts = {},
): number {
  if (o.shape.full && !LOW_POWER) p.state.freezeMs = Math.max(p.state.freezeMs, BLAST.hitStopMs);
  const things = o.things.filter((h) => canPop(p, h));
  const max = opts.max ?? (LOW_POWER ? BLAST.maxPopsLow : BLAST.maxPops);
  const pops = pickPops(things, o.muzzle, o.angle, o.shape, max);
  const boss = opts.boss === false ? null : bossInWay(p, o);
  const plan = o.plan?.(
    pops.map((pp) => ({ x: pp.thing.x, y: pp.thing.y, at: pp.at })),
    boss,
  );
  const chainBefore = p.combo.chain;
  let done = 0;
  pops.forEach((pp, i) => {
    p.scene.time.delayedCall(plan?.pops[i] ?? pp.delayMs, () => {
      onPop(popOne(p, pp.thing, o, (opts.payScale ?? popPayScale)(i)));
      if (++done === pops.length)
        p.combo.chain = Math.min(
          p.combo.chain,
          chainAfter(chainBefore, Math.min(pops.length, opts.chainAdd ?? pops.length)),
        );
    });
  });
  if (boss) hitBoss(p, o, boss.at, plan?.boss);
  if (o.shape.full) p.fx().coinRain(lightFx() ? COIN_RAIN_LOW : COIN_RAIN);
  return pops.length;
}
