/**
 * The menace treatment of the Show (the owner: "make the dry-lings negative impact more
 * obvious"). Anything that harms the band (a Dry-ling, Sir Blowdry, a blocker, a thief) is
 * alarming when it lands, visibly doing harm while it stays and a joy to soak away:
 *  - landing: a red flash, a pulse of red at the edges, a shake (menace/MenaceFx);
 *  - staying: a pulsing danger badge over it, a red ring on every instrument it hurts, and, for a
 *    Dry-ling or a blocker, coins really taken from the show's total each half second (the thieves'
 *    own `ShowPay.steal`, so the counter ticks down and flashes red, coins fly from it to the
 *    creature, and the count of what it holds grows over its head). A thief already steals and
 *    holds its own loot; it gets the badge, the rings and the alarm;
 *  - soaking it away: everything it took bursts back to the counter (the creature's own bonus is
 *    paid by whoever soaked it), the counter flashes gold, the instruments it was hurting spring
 *    back to full speed. A show that ends with it still holding coins loses them.
 * The rules are in menaceRules.ts.
 */

import type Phaser from 'phaser';

import { audioOrchestra } from '../../../audio/AudioOrchestra';
import type { Spinner } from '../../../entities/spinner/Spinner';
import { spawnSparks } from '../../../entities/waterParticle/splashVFX';
import { COLOUR } from '../../../utils/colour';
import type { ShowPay } from '../ShowPay';
import { MenaceFx } from './MenaceFx';
import { MenaceTag } from './MenaceTag';
import {
  MENACE_RETURN_THROWS,
  MENACE_TICK_MS,
  MenaceLedger,
  isHarmed,
  takePerTick,
  type MenaceKind,
  type MenaceSource,
} from './menaceRules';

/** Coins thrown back from a soaked creature spread this wide, px. */
const RETURN_SPREAD_PX = 28;

export interface ShowMenaceDeps {
  readonly scene: Phaser.Scene;
  readonly pay: ShowPay;
  readonly spinners: () => readonly Spinner[];
  /** What a three-star show would pay, the yardstick the take is sized by. */
  readonly third: number;
  /** The coin counter's number, to flash. */
  readonly counter: () => Phaser.GameObjects.Text;
}

interface Tracked {
  readonly kind: MenaceKind;
  readonly tag: MenaceTag;
  tickMs: number;
}

export class ShowMenace {
  private readonly _ledger = new MenaceLedger();
  private readonly _tracked = new Map<object, Tracked>();
  private readonly _fx: MenaceFx;

  constructor(private readonly _d: ShowMenaceDeps) {
    this._fx = new MenaceFx(_d.scene);
  }

  /** What each creature on stage holds, and what has been lost for good, for the console. */
  get holdings(): {
    readonly menaces: readonly { kind: MenaceKind; held: number }[];
    lost: number;
  } {
    const menaces = [...this._tracked.entries()].map(([ref, t]) => ({
      kind: t.kind,
      held: this._ledger.held(ref),
    }));
    return { menaces, lost: this._ledger.lost };
  }

  /** One frame: `sources` are the creatures on stage; `acting` is true while an act is in play (coins are taken only then). */
  update(time: number, delta: number, sources: readonly MenaceSource[], acting: boolean): void {
    const seen = new Set<object>();
    for (const s of sources) {
      seen.add(s.ref);
      let t = this._tracked.get(s.ref);
      if (!t) {
        t = { kind: s.kind, tag: new MenaceTag(this._d.scene, s.x, s.y - s.lift), tickMs: 0 };
        this._tracked.set(s.ref, t);
        this._fx.alarm(s.landing.x, s.landing.y);
      }
      t.tag.follow(s.x, s.y - s.lift, s.y);
      if (s.health !== undefined) t.tag.setHealth(s.health);
      if (!acting || takePerTick(s.kind, this._d.third) <= 0) continue;
      t.tickMs += delta;
      while (t.tickMs >= MENACE_TICK_MS) {
        t.tickMs -= MENACE_TICK_MS;
        this._take(s, t);
      }
    }
    // A creature that has gone without being soaked away (it left by itself) takes what it holds with it.
    for (const [ref, t] of this._tracked) {
      if (seen.has(ref)) continue;
      t.tag.destroy();
      this._tracked.delete(ref);
      this._ledger.lose(ref);
    }
    this._fx.rings(
      this._d
        .spinners()
        .filter(isHarmed)
        .map((s) => ({ x: s.x, y: s.y, radius: s.def.r * s.scaleX })),
      time,
    );
  }

  /**
   * `ref` has been soaked away at `at`: what it held bursts back to the counter, the counter flashes
   * gold and the instruments it was hurting (`hurt`) spring back to full speed.
   */
  soaked(
    ref: object,
    at: { readonly x: number; readonly y: number },
    hurt: readonly Spinner[],
  ): void {
    const t = this._tracked.get(ref);
    const held = this._ledger.release(ref);
    if (t) {
      t.tag.destroy();
      this._tracked.delete(ref);
    }
    if (held > 0) this._giveBack(at, held);
    this._fx.goldFlash(at.x, at.y);
    spawnSparks(this._d.scene, at.x, at.y, COLOUR.sunnyGold);
    this._fx.flashCounter(this._d.counter(), true);
    if (t && (t.kind === 'blocker' || t.kind === 'thief')) audioOrchestra.accent('cheer');
    for (const spinner of hurt) {
      spinner.silenced = false;
      spinner.dried = false;
      spinner.decayScale = 1;
      spinner.maxOut();
      spinner.pulse(1);
    }
  }

  /** Everyone is sent away (an act is won: what they hold comes back; the show ended: it is lost). */
  settle(refund: boolean): void {
    const held = this._ledger.total();
    if (held <= 0) return;
    if (refund) {
      this._ledger.releaseAll();
      const spot = this._d.pay.coinSpot();
      this._giveBack(spot, held);
      this._fx.flashCounter(this._d.counter(), true);
    } else {
      this._ledger.loseAll();
      this._fx.flashCounter(this._d.counter(), false);
    }
  }

  destroy(): void {
    for (const t of this._tracked.values()) t.tag.destroy();
    this._tracked.clear();
    this._fx.destroy();
  }

  private _take(s: MenaceSource, t: Tracked): void {
    const taken = this._d.pay.steal(takePerTick(s.kind, this._d.third), { x: s.x, y: s.y });
    if (taken <= 0) return;
    this._ledger.add(s.ref, taken);
    t.tag.setPile(this._ledger.held(s.ref));
    this._fx.flashCounter(this._d.counter(), false);
  }

  private _giveBack(at: { readonly x: number; readonly y: number }, amount: number): void {
    const spread = (): number => (Math.random() - 0.5) * RETURN_SPREAD_PX;
    this._d.pay.payBurst(
      Array.from({ length: MENACE_RETURN_THROWS }, () => ({
        x: at.x + spread(),
        y: at.y + spread(),
      })),
      amount,
    );
  }
}
