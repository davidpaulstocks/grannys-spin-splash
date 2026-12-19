/**
 * Mercy for slow newcomers, from the scene's side (rules in mercyRules.ts, numbers in
 * mercy.data.ts): the pay rises smoothly the longer nothing has been bought in the first places, a
 * waiting padlock forgives more missing musicians the longer it waits, and a chair that is nearly
 * affordable is ringed and pointed at again after a few seconds. A purchase resets all three.
 */

import { MAP_PLACES } from '../../../entities/world/mapPlaces.data';
import type { ConcertBank } from '../ConcertBank';
import { CONCERT_ECONOMY } from '../concertEconomy';
import type { ConcertRun } from '../concertFrame';
import type { ConcertKit } from '../concertKit.types';
import { padlockWaiting } from '../padlockRules';
import { noteMercyClock, resumed, resumedMercyMs } from '../resume/concertResume';
import { ChairBeacon } from './ChairBeacon';
import { SpinnerState } from '../../../entities/spinner/spinner.types';
import {
  mercyMultiplier,
  mercyStartMs,
  nearlyAffordable,
  nudgedFor,
  padlockForgive,
  placeStartGift,
  sustainDone,
  sustainTick,
} from './mercyRules';
import { THIRD_PADLOCK } from './mercy.data';
import { luckyGlint } from './LuckyGlint';
import { PadlockCharge } from './PadlockCharge';
import { PadlockFeedback } from './PadlockFeedback';
import { playFlight } from '../teach/TeachFlight';
import { afterBreakGift, chairTip, newPlaceForgive, nextChairLit, StallClock } from './stallRules';
import { luckyBroke } from '../../../systems/funnelConcert';
import { AFTER_BREAK_LIGHT_MS } from './stall.data';

export class ConcertMercy {
  private readonly _place: number;
  private readonly _beacon: ChairBeacon;
  private readonly _charge: PadlockCharge;
  private readonly _feedback: PadlockFeedback;
  /** How long enough musicians have been playing for the waiting third padlock, ms. */
  private _sustainMs = 0;
  /** Play time since the last purchase, ms (carried across a turn of the phone). */
  private _sinceMs = 0;
  /** How long the padlock has waited for the band (with its hard cap), and how long the chair has been nearly affordable, ms. */
  private readonly _stall = new StallClock();
  private _forced = false;
  /** How long the next chair has been out of the bank's reach since the last purchase or padlock, ms. */
  private _outOfReachMs = 0;
  private _heldMs = 0;
  /** Play time since the place opened with no padlock broken (a new place's first padlock relaxes on it), ms. */
  private _openMs = 0;
  /** The padlocks broken when last seen, the end of the lit-next-chair window, and whether its coin flight is still owed. */
  private _padlocksSeen: number;
  private _litUntil = -Infinity;
  private _flightOwed = false;
  /** The LUCKY! glint was shown for the padlock now waiting. */
  private _lucky = false;

  constructor(
    private readonly _kit: ConcertKit,
    private readonly _run: ConcertRun,
    private readonly _bank: ConcertBank,
  ) {
    this._place = Math.max(
      0,
      MAP_PLACES.findIndex((p) => p.id === _run.placeId),
    );
    this._padlocksSeen = _run.padlocks;
    this._openNewPlace();
    this._beacon = new ChairBeacon(_kit.scene);
    this._charge = new PadlockCharge(_kit, _run);
    this._feedback = new PadlockFeedback(_kit, _run);
  }

  /**
   * A place after the Garden starts with the mercy half way up (a x1.5 pay) and, if the bank cannot
   * buy its first empty chair, the coins that make up the difference. A turn of the phone is the
   * same visit: it carries the clock and the bank on.
   */
  private _openNewPlace(): void {
    if (resumed()) {
      this._sinceMs = resumedMercyMs();
      return;
    }
    this._sinceMs = mercyStartMs(this._place);
    const { _kit: kit, _run: run } = this;
    const seated = kit.wall.spinners.length;
    const price = seated < run.totalSeats ? CONCERT_ECONOMY.seatPrice(run.placeId, seated + 1) : 0;
    const gift = placeStartGift(this._place, this._bank.coins, price);
    if (gift > 0) this._bank.give(gift);
  }

  /** Milliseconds the chair has been nudged for, or null (the chair guide's hand and ring read it). */
  get nudgedForMs(): number | null {
    return nudgedFor(this._heldMs);
  }

  /** A seat or a blaster was bought: everything starts over. */
  purchased(): void {
    this._sinceMs = 0;
    this._heldMs = 0;
    this._stall.purchased();
    this._outOfReachMs = 0;
    this._litUntil = -Infinity;
    this._sustainMs = 0;
  }

  /** One frame. */
  update(deltaMs: number): void {
    const { _kit: kit, _run: run } = this;
    const seated = kit.wall.spinners.length;
    if (run.started && run.live && !run.leaving) {
      this._sinceMs += deltaMs;
      const price =
        seated < run.totalSeats ? CONCERT_ECONOMY.seatPrice(run.placeId, seated + 1) : 0;
      this._heldMs = nearlyAffordable(this._bank.coins, price) ? this._heldMs + deltaMs : 0;
      if (run.padlocks === 0) this._openMs += deltaMs;
      this._tipChair(deltaMs, price);
    }
    const verdict = this._stall.tick({
      dtMs: deltaMs,
      counting: run.started && run.live && !run.leaving,
      waiting: padlockWaiting(run.totalSeats, seated, run.padlocks, run.placeId),
      padlock: run.padlocks,
      seated,
      placeIndex: this._place,
    });
    this._forced = verdict.forced && run.started && !run.leaving;
    const waitingMs = this._stall.waitingMs;
    this._afterBreak(kit.scene.time.now);
    noteMercyClock(this._sinceMs);
    kit.pay.mercy = mercyMultiplier(this._sinceMs, this._place);
    const stall = Math.max(
      verdict.forgive,
      newPlaceForgive(this._place, run.padlocks, this._openMs, seated),
    );
    const forgive = Math.max(padlockForgive(this._place, seated, waitingMs, run.padlocks), stall);
    run.mercyForgive = forgive;
    this._sustain(deltaMs, seated, forgive);
    this._breakStalled();
    this._feedback.update(kit.scene.time.now, Math.max(1, seated - forgive));
    const lit = nextChairLit(kit.scene.time.now, this._litUntil);
    this._beacon.show((this.nudgedForMs !== null || lit) && !run.leaving ? kit.ghost.spot : null);
    this._flyCoins();
    this._charge.update(deltaMs);
  }

  /** A chair the bank has not reached for a while is paid for once (stallRules.chairTip). */
  private _tipChair(deltaMs: number, price: number): void {
    this._outOfReachMs = price > 0 && this._bank.coins < price ? this._outOfReachMs + deltaMs : 0;
    const tip = chairTip(this._place, this._outOfReachMs, this._bank.coins, price);
    if (tip > 0) {
      this._bank.give(tip);
      this._outOfReachMs = 0;
    }
  }

  /** The Garden's third padlock also breaks once the band has played for a few seconds (mercyRules.sustainTick). */
  private _sustain(deltaMs: number, seated: number, forgive: number): void {
    const { _kit: kit, _run: run } = this;
    const third =
      this._place === 0 &&
      run.padlocks === THIRD_PADLOCK &&
      run.started &&
      !run.leaving &&
      padlockWaiting(run.totalSeats, seated, run.padlocks, run.placeId);
    const playing = kit.wall.spinners.filter(
      (s) => s.playingState === SpinnerState.MEDIUM || s.playingState === SpinnerState.FULL,
    ).length;
    this._sustainMs = third ? sustainTick(this._sustainMs, playing, seated - forgive, deltaMs) : 0;
    run.mercyPlayingOk = third && sustainDone(this._sustainMs);
  }

  /** A padlock that has been the only thing left for too long breaks by itself, with a LUCKY! pop. */
  private _breakStalled(): void {
    const run = this._run;
    if (!this._forced) return;
    run.mercyPlayingOk = true;
    if (this._lucky) return;
    this._lucky = true;
    luckyGlint(this._kit, run.placeId, run.padlocks);
    luckyBroke(run.placeId);
  }

  /** The first padlock just broke: the next chair is lit, made affordable and a coin flight points at it. */
  private _afterBreak(now: number): void {
    const run = this._run;
    if (run.padlocks === this._padlocksSeen) return;
    const rose = run.padlocks > this._padlocksSeen;
    this._padlocksSeen = run.padlocks;
    this._stall.reset();
    this._outOfReachMs = 0;
    this._lucky = false;
    if (!rose) return;
    this._litUntil = now + AFTER_BREAK_LIGHT_MS;
    this._flightOwed = true;
    const seated = this._kit.wall.spinners.length;
    const price = seated < run.totalSeats ? CONCERT_ECONOMY.seatPrice(run.placeId, seated + 1) : 0;
    const gift = afterBreakGift(this._place, run.padlocks, this._bank.coins, price);
    if (gift > 0) this._bank.give(gift);
  }

  /** One flight of sparkles from the band to the lit chair, once it is on the wall. */
  private _flyCoins(): void {
    const spot = this._kit.ghost.spot;
    if (!this._flightOwed || !spot) return;
    this._flightOwed = false;
    // A coin flies from the counter into the ring: the money is what buys the chair.
    const counter = this._kit.counter;
    const from = { x: counter.x, y: counter.y };
    playFlight(this._kit.scene, from, spot, null);
  }

  destroy(): void {
    this._feedback.destroy();
    this._beacon.destroy();
    this._charge.destroy();
  }
}
