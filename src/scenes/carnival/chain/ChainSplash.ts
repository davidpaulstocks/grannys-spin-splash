/**
 * Chain Splash on the wall (`?arm=chain:on`): watches the creatures, and when one bursts (by a bomb,
 * a knock or another splash) throws a ring of its water a beat later that soaks the ones beside it.
 * Hits are delivered through the blaster's own host, so a soaked creature reacts, pays and counts
 * exactly as if a bomb had reached it. The rules and the book-keeping are in `chainRules.ts`.
 */

import { inARow } from '../onebomb/streak';
import { oneBombNow } from '../onebomb/onebombRules';
import type Phaser from 'phaser';

import { heldForLesson } from '../charge/packGuard';
import { payoutSeam } from '../payout/payoutSeam';
import { first10ChainEnd } from '../first10/first10State';
import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { chainMade } from '../../../systems/funnelVerb';
import { milestone } from '../../../systems/milestones';
import { view } from '../../../utils/view';
import { ART } from '../carnivalArt';
import type { Bolt, CarnivalFire, Hittable } from '../CarnivalFire';
import type { CarnivalFx } from '../CarnivalFx';
import { CHAIN } from './chain.data';
import { bandReachMul } from '../bandpower/perkState';
import { perkCue } from '../encore/perkCue';
import {
  ChainBook,
  linkGold,
  maxLinksFor,
  reachOf,
  soaked,
  type ChainEnd,
  type Ripple,
} from './chainRules';

export interface ChainHost {
  readonly scene: Phaser.Scene;
  readonly fx: CarnivalFx;
  readonly fire: CarnivalFire;
  pay(gold: number, x: number, y: number): void;
}

/** Something that dresses the chain up (the juice, `juice/Juice.ts`): told of every burst, thread and ending. */
export interface ChainListener {
  /** How link `link`'s counter looks. */
  linkLook(link: number): { colour: string; big: boolean; grow: number };
  /** A creature `size` px across burst at (x, y) as link `link` (1 for a chain's first). */
  burst(x: number, y: number, size: number, link: number): void;
  /** A splash at (x0, y0) soaked the creature at (x1, y1), which may be link `link`. */
  thread(x0: number, y0: number, x1: number, y1: number, link: number): void;
  /** A chain of `links` ended at (x, y); `capped` when it reached the most a chain may. */
  end(links: number, x: number, y: number, capped: boolean): void;
}

/** What the chain reads of a creature (a `CarnivalTarget`, seen through the blaster's hittables). */
interface Creature {
  readonly id: number;
  readonly x: number;
  readonly y: number;
  readonly size: number;
  readonly alive: boolean;
  readonly solid: boolean;
  readonly state: string;
  readonly isBoss: boolean;
  readonly def: { readonly kind: string };
}

const GOLD = '#FFC93C';
/** Where on the body a splash lands, as a share of the hit radius (a solid hit, never a graze). */
const HIT_OFF_SHARE = 0.4;
const COUNT_LIFT = 0.7;

export class ChainSplash {
  private readonly _book = new ChainBook(() => maxLinksFor(view.portrait));
  private readonly _watch = new Map<number, Creature>();
  private readonly _bolt: Bolt;
  private _now = 0;
  /** The longest chain this world (the debug read-out and the console line a recording keeps). */
  best = 0;
  /** The juice, when its arm is on. */
  listener: ChainListener | null = null;

  constructor(private readonly _h: ChainHost) {
    // A splash reaches its neighbours as a bolt that never flew: the host routes it like any other.
    this._bolt = {
      img: _h.scene.add.image(0, 0, ART.droplet).setVisible(false),
      fixed: true,
      alive: false,
      x: 0,
      y: 0,
      prevX: 0,
      prevY: 0,
      angle: 0,
      left: 0,
      size: 1,
      pierce: 0,
      ricochets: 0,
      tier: 0,
      perfect: false,
      press: false,
      cageOnly: false,
      hits: new Set<number>(),
    };
  }

  /** One frame, `dtS` world seconds. */
  update(dtS: number): void {
    this._now += dtS * 1000;
    const things = this._h.fire.host.hittables();
    for (const [id, t] of this._watch) {
      if (!t.alive) this._watch.delete(id);
      else if (t.state !== 'live') {
        this._watch.delete(id);
        this._burst(t);
      }
    }
    for (const h of things) {
      const t = creatureOf(h);
      if (t && t.solid && !t.isBoss) this._watch.set(t.id, t);
    }
    for (const r of this._book.due(this._now)) this._ripple(r, things);
    for (const e of this._book.ended(this._now)) this._end(e);
  }

  /** A creature has burst: its place in the chain shows and pays, and its own splash is booked. */
  private _burst(t: Creature): void {
    if (t.def.kind === 'singer') return;
    if (oneBombNow()) {
      const n = inARow(this._h.fire.host.chain(), t.x, t.y);
      this.best = Math.max(this.best, n);
      return this.listener?.burst(t.x, t.y, t.size, n);
    }
    const reach = reachOf(t.size, view.portrait);
    const { link } = this._book.burst(t.id, t.x, t.y, reach, this._now);
    this.listener?.burst(t.x, t.y, t.size, link);
    if (link < CHAIN.showFrom) return;
    milestone({ kind: 'link', n: link });
    this._h.pay(linkGold(link), t.x, t.y);
    const look = this.listener?.linkLook(link);
    const y = t.y - t.size * COUNT_LIFT;
    if (look) this._h.fx.words.float(t.x, y, `x${link}`, look.colour, look.big, look.grow);
    else this._h.fx.float(t.x, y, `x${link}`, GOLD, link >= CHAIN.bigFrom);
  }

  /** The splash goes off: a ring of the blaster's water, and every creature it touches is soaked. */
  private _ripple(r: Ripple, things: readonly Hittable[]): void {
    const fx = this._h.fx;
    const tint = this._h.fire.bombTint;
    fx.ring(r.x, r.y, r.reach / CHAIN.ringFinalPx, tint);
    fx.splash(r.x, r.y, CHAIN.droplets, 1, tint);
    // Only what the player can see: a creature still on its way in past the edge is never popped unseen.
    const live = things.filter((h) => {
      const t = creatureOf(h);
      const seen = h.x >= view.left && h.x <= view.right && h.y >= view.top;
      return t !== null && t.solid && !t.isBoss && seen && !heldForLesson(t);
    });
    const hit = soaked(r.x, r.y, r.reach, live);
    if (hit.length > 0 && bandReachMul() > 1) perkCue('percussion', r.x, r.y, r.reach);
    this._book.soakedBy(
      r.chain,
      hit.map((s) => s.id),
      this._now,
    );
    const next = this._book.linksOf(r.chain) + 1;
    for (const h of hit) {
      const t = creatureOf(h);
      if (!t || !t.solid) continue;
      this.listener?.thread(r.x, r.y, t.x, t.y, next);
      const b = this._bolt;
      b.prevX = b.x = r.x;
      b.prevY = b.y = r.y;
      b.angle = Math.atan2(t.y - r.y, t.x - r.x);
      this._h.fire.host.onHit(h, b, h.r * HIT_OFF_SHARE, t.x, t.y);
      if (t.alive && t.state !== 'live') {
        this._watch.delete(t.id);
        this._burst(t);
      }
    }
  }

  /** A chain has run out: a long one gets the band's flourish, and a line a playtest recording keeps. */
  private _end(e: ChainEnd): void {
    this.best = Math.max(this.best, e.links);
    payoutSeam.chain?.(e.links);
    first10ChainEnd(e.links, e.x, e.y);
    chainMade(e.links);
    this.listener?.end(e.links, e.x, e.y, e.links >= maxLinksFor(view.portrait));
    if (e.links < CHAIN.bigFrom) return;
    this._h.fx.kick(false);
    audioOrchestra.accent('combo', Math.min(5, e.links - CHAIN.bigFrom + 1));
    console.info(`[verb] chain ${e.links}`);
  }

  destroy(): void {
    this._bolt.img.destroy();
    this._watch.clear();
  }
}

/** The creature behind a hittable, or null for a missile, the cage, the Gong or a prop. */
function creatureOf(h: Hittable): Creature | null {
  return h.kind === 'target' ? (h.ref as Creature) : null;
}
