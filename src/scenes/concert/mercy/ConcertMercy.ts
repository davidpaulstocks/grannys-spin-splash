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
import { noteMercyClock, resumedMercyMs } from '../resume/concertResume';
import { ChairBeacon } from './ChairBeacon';
import { SpinnerState } from '../../../entities/spinner/spinner.types';
import {
  mercyMultiplier,
  nearlyAffordable,
  nudgedFor,
  padlockForgive,
  sustainDone,
  sustainTick,
} from './mercyRules';
import { THIRD_PADLOCK } from './mercy.data';
import { PadlockCharge } from './PadlockCharge';
import { PadlockFeedback } from './PadlockFeedback';

export class ConcertMercy {
  private readonly _place: number;
  private readonly _beacon: ChairBeacon;
  private readonly _charge: PadlockCharge;
  private readonly _feedback: PadlockFeedback;
  /** How long enough musicians have been playing for the waiting third padlock, ms. */
  private _sustainMs = 0;
  /** Play time since the last purchase, ms (carried across a turn of the phone). */
  private _sinceMs = resumedMercyMs();
  /** How long the padlock has waited for the band, and how long the chair has been nearly affordable, ms. */
  private _waitingMs = 0;
  private _heldMs = 0;

  constructor(
    private readonly _kit: ConcertKit,
    private readonly _run: ConcertRun,
    private readonly _bank: ConcertBank,
  ) {
    this._place = Math.max(
      0,
      MAP_PLACES.findIndex((p) => p.id === _run.placeId),
    );
    this._beacon = new ChairBeacon(_kit.scene);
    this._charge = new PadlockCharge(_kit, _run);
    this._feedback = new PadlockFeedback(_kit, _run);
  }

  /** Milliseconds the chair has been nudged for, or null (the chair guide's hand and ring read it). */
  get nudgedForMs(): number | null {
    return nudgedFor(this._heldMs);
  }

  /** A seat or a blaster was bought: everything starts over. */
  purchased(): void {
    this._sinceMs = 0;
    this._heldMs = 0;
    this._waitingMs = 0;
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
      const waiting = padlockWaiting(run.totalSeats, seated, run.padlocks, run.placeId);
      this._waitingMs = waiting ? this._waitingMs + deltaMs : 0;
    }
    noteMercyClock(this._sinceMs);
    kit.pay.mercy = mercyMultiplier(this._sinceMs, this._place);
    const forgive = padlockForgive(this._place, seated, this._waitingMs, run.padlocks);
    run.mercyForgive = forgive;
    this._sustain(deltaMs, seated, forgive);
    this._feedback.update(kit.scene.time.now, Math.max(1, seated - forgive));
    this._beacon.show(this.nudgedForMs !== null && !run.leaving ? kit.ghost.spot : null);
    this._charge.update(deltaMs);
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

  destroy(): void {
    this._feedback.destroy();
    this._beacon.destroy();
    this._charge.destroy();
  }
}
