/**
 * Runs the engagement pulse on the scene's update: the session's milestone clock (a medal and a gift at
 * 30, 60, 90, 120 and 180 s of play), the place's present clock (a mystery present every 40 to 55 s of
 * open play, never beside a golden creature), what a popped present holds, and the friend trail.
 */

import type Phaser from 'phaser';

import { bigStarted, mayStart } from '../moments/busyBudget';
import { view } from '../../../utils/view';
import type { Hittable } from '../controls/fire.types';
import type { AssistTarget } from '../powerRules';
import { playBottom } from '../playArea';
import type { ScenePieces } from '../sceneHosts';
import { seedOf } from '../golden/goldenRules';
import { Gifts } from './Gifts';
import { FriendTrail, bakeFace } from './FriendTrail';
import { Medal } from './Medal';
import { MysteryGift, PULSE_GIFT_ID } from './MysteryGift';
import {
  FRIEND_TRAIL_ON,
  GIFT_SCHEDULE,
  MEDAL,
  MILESTONE_PAY,
  MYSTERY_GIFTS_ON,
  SURPRISE_PAY,
  TIME_MILESTONES_ON,
  GIFT_LOOK,
  type MilestoneGift,
  type Surprise,
} from './pulse.data';
import { warmPulseArt, type Glyph } from './pulseArt';
import {
  GiftClock,
  MilestoneClock,
  giftAllowed,
  giftMustLeave,
  pickSurprise,
  pipsOf,
  pulseOpen,
  trailLit,
  type PulseMoment,
  type TrailView,
} from './pulseRules';
import { featUsed } from '../../../systems/funnelFeat';
import { hudLean } from '../hud/hudLeanState';

/** The session's play clock: it carries across worlds (the page session, nothing saved). */
const session = new MilestoneClock();

const MILESTONE_GLYPH: Record<MilestoneGift, Glyph> = {
  coins: 'coin',
  surge: 'bolt',
  mystery: 'chest',
  blast: 'burst',
  golden: 'star',
};

const SURPRISE_GLYPH: Record<Surprise, Glyph> = {
  coins: 'coin',
  surge: 'bolt',
  friend: 'star',
  blast: 'burst',
  heart: 'heart',
  confetti: 'confetti',
};

const AIM_AHEAD_MS = 220;
/** The gift is handed over this long after the medal lands, ms. */
const GIFT_AFTER_MS = MEDAL.inMs + 260;

export class PulseDirector {
  private readonly _gifts: Gifts;
  private readonly _medal: Medal | null;
  private readonly _trail: FriendTrail | null;
  private readonly _clock: GiftClock;
  private _gift: MysteryGift | null = null;
  private _retry = 0;
  /** Debug read-outs. */
  popped: Surprise[] = [];
  escaped = 0;
  milestones: MilestoneGift[] = [];
  /** Debug: the next present's surprise. */
  forceNext: Surprise | null = null;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _p: () => ScenePieces,
    private readonly _moment: () => Omit<PulseMoment, 'gift'>,
    private readonly _trailView: () => TrailView & { visible: boolean },
    private readonly _friends: () => string[],
    placeId: string,
  ) {
    warmPulseArt(_scene);
    this._gifts = new Gifts(_scene, _p);
    this._medal = TIME_MILESTONES_ON && !hudLean() ? new Medal(_scene) : null;
    this._trail =
      FRIEND_TRAIL_ON && !hudLean() ? new FriendTrail(_scene, placeId, pipsOf(_trailView())) : null;
    this._clock = new GiftClock(seedOf(placeId));
  }

  get gift(): MysteryGift | null {
    return this._gift;
  }

  get gifts(): Gifts {
    return this._gifts;
  }

  get session(): MilestoneClock {
    return session;
  }

  get clock(): GiftClock {
    return this._clock;
  }

  hittables(): Hittable[] {
    const g = this._gift;
    return g && g.inPlay && !this._moment().golden ? [g.hit] : [];
  }

  assist(): { id: number; t: AssistTarget } | null {
    const g = this._gift;
    if (!g || !g.inPlay || this._moment().golden) return null;
    const a = g.ahead(AIM_AHEAD_MS);
    return {
      id: PULSE_GIFT_ID,
      t: { x: a.x, y: a.y, r: g.hit.r, prize: true, body: g.hit.r * 0.8 },
    };
  }

  thrown(ax: number, ay: number): void {
    this._gifts.thrown(ax, ay);
  }

  update(dt: number): void {
    const m: PulseMoment = { ...this._moment(), gift: !!this._gift };
    this._gifts.update(dt);
    if (this._gifts.surging && (m.boss || m.cage || m.held || !m.playing)) this._gifts.stop();
    if (this._gift) {
      if (giftMustLeave(m)) this._gift.hurry();
      if (this._gift.update(dt)) this.escaped++;
      if (this._gift.gone) this._dropGift();
    }
    if (this._trail) {
      const v = this._trailView();
      this._trail.update(trailLit(v), v.visible);
    }
    if (TIME_MILESTONES_ON) {
      const g = session.step(dt, m);
      if (g) this._owed.push([session.done - 1, g]);
      const next = mayStart('gift') ? this._owed.shift() : undefined;
      if (next) {
        bigStarted('gift');
        this.celebrate(...next);
      }
    }
    if (!MYSTERY_GIFTS_ON || !this._clock.step(dt, giftAllowed(m) && mayStart('gift'))) return;
    this._retry -= dt;
    if (this._retry > 0) return;
    if (!this.spawnGift()) this._retry = GIFT_SCHEDULE.retryMs;
  }

  /** Milestones waiting for their turn on the stage. */
  private readonly _owed: [number, MilestoneGift][] = [];

  /** Milestone `index` reached: the medal, then its gift. */
  celebrate(index: number, gift: MilestoneGift): void {
    this.milestones.push(gift);
    const p = this._p();
    this._medal?.show(index, MILESTONE_GLYPH[gift], p.fx());
    p.audio.accent('combo', 5);
    this._scene.time.delayedCall(GIFT_AFTER_MS, () => this._give(gift));
  }

  private _give(gift: MilestoneGift): void {
    if (!this._scene.sys.isActive()) return;
    const at = {
      x: view.centreX,
      y: view.top + MEDAL.topPx[view.portrait ? 'portrait' : 'landscape'],
    };
    switch (gift) {
      case 'coins':
        return this._gifts.coins(MILESTONE_PAY.coinKills, at.x, at.y);
      case 'surge':
        return this._gifts.surge(MILESTONE_PAY.surgeMs);
      case 'mystery':
        if (!this.spawnGift()) this._gifts.coins(SURPRISE_PAY.coinKills, at.x, at.y);
        return;
      case 'blast':
        return this._gifts.armBlast();
      case 'golden':
        this._gift?.hurry();
        if (!this._gifts.golden()) this._gifts.coins(MILESTONE_PAY.coinKills, at.x, at.y);
    }
  }

  /** Sends a present now; true when it came. */
  spawnGift(): boolean {
    if (this._gift || this._moment().golden) return false;
    const b = this._p().bounds();
    this._gift = new MysteryGift(
      this._scene,
      view.left,
      view.right,
      Math.max(b.top, view.top + GIFT_LOOK.minYPx[view.portrait ? 'portrait' : 'landscape']),
      playBottom(),
      this._clock.next(),
      this._clock.next(),
      (x, y) => this._opened(x, y),
    );
    this._clock.came();
    bigStarted('gift');
    return true;
  }

  /** A present was popped at (x, y): its burst, and one surprise (`force` picks it, for the debug hooks). */
  private _opened(x: number, y: number, force?: Surprise): void {
    featUsed('gift');
    const p = this._p();
    const fx = p.fx();
    fx.ring(x, y, 1.5, 0xff6ba8);
    fx.ring(x, y, 0.9, 0xffc93c);
    fx.confetti(x, y, 16);
    fx.kick(false);
    const friends = this._friends();
    const jeop = this._gifts.heartDown();
    const kind =
      force ??
      this.forceNext ??
      pickSurprise(this._clock.next(), { friend: friends.length > 0, heartDown: jeop });
    this.forceNext = null;
    const done = this._surprise(kind, x, y, friends);
    this.popped.push(done);
    const face =
      done === 'friend' && this._gifts.lastFriend
        ? bakeFace(this._scene, this._gifts.lastFriend)
        : null;
    this._gifts.show(SURPRISE_GLYPH[done], x, y, face ?? undefined);
  }

  private _surprise(kind: Surprise, x: number, y: number, friends: string[]): Surprise {
    const g = this._gifts;
    switch (kind) {
      case 'surge':
        g.surge(SURPRISE_PAY.surgeMs);
        return kind;
      case 'blast':
        g.armBlast();
        return kind;
      case 'friend': {
        const id = friends[Math.floor(this._clock.next() * friends.length) % friends.length];
        if (id && g.friend(id)) return kind;
        break;
      }
      case 'heart':
        if (g.heart(x, y)) return kind;
        break;
      case 'confetti':
        g.confetti(x, y);
        return kind;
      case 'coins':
        break;
    }
    g.coins(SURPRISE_PAY.coinKills, x, y);
    return 'coins';
  }

  /** Debug: a present popped now with surprise `kind`. */
  forceOpen(kind: Surprise): void {
    const x = view.centreX;
    const y = view.top + view.height * 0.35;
    this._opened(x, y, kind);
  }

  /** Debug: open play counts toward the milestones as if `ms` had passed. */
  skipTo(ms: number): void {
    session.setPlayMs(ms);
  }

  /** Whether the stage is open now (debug). */
  open(): boolean {
    return pulseOpen({ ...this._moment(), gift: !!this._gift });
  }

  private _dropGift(): void {
    const g = this._gift;
    this._gift = null;
    if (g) this._scene.time.delayedCall(200, () => g.destroy());
  }

  destroy(): void {
    this._gift?.destroy();
    this._gift = null;
    this._gifts.destroy();
    this._medal?.destroy();
    this._trail?.destroy();
  }
}
