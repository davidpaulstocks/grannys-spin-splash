/**
 * How the band answers the player's water: the spotlight on a squirted
 * musician, the wake-up call for a sleeping one, and the spray notes that
 * follow. It keeps the per-seat state; `AudioOrchestra` owns the clock and
 * hands it the step each answer falls on.
 *
 * Spotlight: while water is landing on a spinner its musician steps forward
 * and the rest of the band dips, then it relaxes back. With the wake-up call
 * this is what ties a spinner to its instrument by ear.
 */

import type { Conductor } from './Conductor';
import { seatChannel, TIER_ORNAMENT } from './conductorTuning';
import { busyScale, playingShare, spotlightDuckLevel, sprayLift } from './entrance';
import type { EntranceDirector } from './EntranceDirector';
import { gestureSteps } from './metre';
import type { PendingNote } from './orchestraTypes';
import type { OrchestraGraph } from './OrchestraGraph';

/** A musician is audible from the first drop and grows with its spinner. */
const SEAT_LEVEL_FLOOR = 0.5;

/** Spray notes: at most one per spinner per eighth note, and a few at once across the wall. */
const SPRAY_MAX_PER_STEP = 3;
/** Once a musician is playing their own part, their spray notes step back so the part stays the hero. */
const SPRAY_LEVEL_AWAKE = 0.85;
const SPRAY_LEVEL_FULL = 0.7;
/** How many gestures the wake-up call occupies before ordinary spray notes resume (its long note is still ringing). */
const WAKE_CALL_GESTURES = 6;
const SPRAY_AWAKE_CHARGE = 0.4;
const SPRAY_FULL_CHARGE = 0.8;

const SPOTLIGHT_HOLD_SECONDS = 0.6;
/**
 * Strong on purpose. The first version (x1.3 up, x0.78 down) was a nudge, and
 * the note back was that a squirted instrument did not "take a commanding
 * presence". Now it is plainly in front and the band plainly behind it.
 */
const SPOTLIGHT_BOOST = 1.7;
const SPOTLIGHT_DUCK = 0.5;
/** A spotlit musician is heard at least this loud, however sleepy its spinner still is… */
const SPOTLIGHT_MIN_LEVEL = 0.9;
/** …and plays its whole written part, not the sleepy outline, for as long as it is being squirted. */
const SPOTLIGHT_PART_CHARGE = 0.5;

export class SquirtDirector {
  private _lastSprayStep: number[] = [];
  /** Audio-clock time until which each seat is in the spotlight. */
  private _spotlightUntil: number[] = [];
  /** Seats whose musician is asleep, so the next splash is a wake-up call. */
  private _asleep: boolean[] = [];
  private _sprayCounter: number[] = [];
  /** Seats that have reached full speed since last being silent, not yet handed on. */
  private _newlyFull: number[] = [];
  private _wasFull: boolean[] = [];
  /** How busy the band is, 0..1 (`busyScale` of the share playing), as of the last `mix`. */
  private _busy = 0;
  private _spraysOnStep = { step: -1, count: 0 };

  /** Forgets every seat: a new round. */
  reset(): void {
    this._lastSprayStep = [];
    this._sprayCounter = [];
    this._spotlightUntil = [];
    this._asleep = [];
    this._newlyFull = [];
    this._wasFull = [];
    this._busy = 0;
  }

  /** How busy the band is, 0..1, as of the last `mix`. */
  get busy(): number {
    return this._busy;
  }

  /** The seats that first reached full speed since the last call (each once per time it was silent). */
  takeNewlyFull(): number[] {
    return this._newlyFull.splice(0);
  }

  /** Moves each musician's fader from its charge and the spotlight; call once per frame. */
  mix(graph: OrchestraGraph, charges: readonly number[], now: number): void {
    this._busy = busyScale(playingShare(charges));
    const duck = spotlightDuckLevel(SPOTLIGHT_DUCK, this._busy);
    const anySpotlit = this._spotlightUntil.some((until) => until > now);
    charges.forEach((charge, seat) => {
      if (charge <= 0) {
        this._asleep[seat] = true;
        this._wasFull[seat] = false;
      } else {
        // A musician already playing (the Concert's band opens playing) is not woken by a hit: it
        // answers with its own spray note at once, not a queued wake-up call that can wait beats
        // behind another entrance and silences its sprays meanwhile.
        this._asleep[seat] ??= false;
        if (charge >= TIER_ORNAMENT && !this._wasFull[seat]) {
          this._wasFull[seat] = true;
          this._newlyFull.push(seat);
        }
      }
      const level = charge > 0 ? SEAT_LEVEL_FLOOR + (1 - SEAT_LEVEL_FLOOR) * charge : 0;
      const spotlit = (this._spotlightUntil[seat] ?? 0) > now;
      const focus = spotlit ? SPOTLIGHT_BOOST : anySpotlit ? duck : 1;
      const heard = spotlit ? Math.max(level, SPOTLIGHT_MIN_LEVEL) : level;
      graph.setLevel(seatChannel(seat), heard * focus);
    });
  }

  /** The charges the conductor plays from: a spotlit seat plays its whole part. */
  playingCharges(charges: readonly number[], now: number): number[] {
    return charges.map((charge, seat) =>
      (this._spotlightUntil[seat] ?? 0) > now ? Math.max(charge, SPOTLIGHT_PART_CHARGE) : charge,
    );
  }

  /**
   * Water has landed on the spinner at `spinner` (seat `seat`): holds the
   * spotlight and, if a note is due on `step`, plays it. Returns the note for
   * the wall, or null when the hit was too close to the last to get its own.
   */
  hit(
    ctx: BaseAudioContext,
    graph: OrchestraGraph,
    conductor: Conductor,
    args: {
      spinner: number;
      seat: number;
      step: number;
      origin: number;
      charge: number;
      entrances: EntranceDirector;
    },
  ): PendingNote | null {
    const { spinner, seat, step, origin, charge, entrances } = args;
    // Every landed hit holds the spotlight, including the ones too close
    // together to each get a note of their own.
    this._spotlightUntil[seat] = ctx.currentTime + SPOTLIGHT_HOLD_SECONDS;
    const time = conductor.timeOfStep(step, origin);
    if (this._asleep[seat] !== false) {
      // First splash on a sleeping musician: the wake-up call, on its own
      // instrument, ahead of everything else. It takes the place of the
      // ordinary spray notes for its length.
      this._asleep[seat] = false;
      const busy = this._busy;
      entrances.arrive(ctx, graph, conductor, { seat, kind: 'in', step, time, busy });
      this._lastSprayStep[seat] = step + gestureSteps(conductor.metre, WAKE_CALL_GESTURES);
      return { spinner, time, velocity: 1, spray: true };
    }
    // One spray note per spinner per eighth of a bar's beat.
    const interval = Math.max(1, Math.round(conductor.metre.stepsPerBeat / 2));
    if (step - (this._lastSprayStep[seat] ?? -interval) < interval) return null;
    if (this._spraysOnStep.step !== step) this._spraysOnStep = { step, count: 0 };
    if (this._spraysOnStep.count >= SPRAY_MAX_PER_STEP) return null;
    this._spraysOnStep.count++;
    this._lastSprayStep[seat] = step;
    const counter = this._sprayCounter[seat] ?? 0;
    this._sprayCounter[seat] = counter + 1;

    // A musician already playing steps back to keep the part the hero, unless the band is
    // busy: then the squirt is lifted (and sits an octave up) so it is heard above the mix.
    const base =
      charge >= SPRAY_FULL_CHARGE
        ? SPRAY_LEVEL_FULL
        : charge >= SPRAY_AWAKE_CHARGE
          ? SPRAY_LEVEL_AWAKE
          : 1;
    const playing = charge >= SPRAY_AWAKE_CHARGE;
    const level = playing ? base * sprayLift(this._busy) : base;
    conductor.spray(ctx, graph, seat, step, time, {
      counter,
      level,
      busy: playing ? this._busy : 0,
    });
    return { spinner, time, velocity: level, spray: true };
  }
}
