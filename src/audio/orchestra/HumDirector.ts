/**
 * A show's hum: from the moment a show's scene opens the place is not silent. Its own score's bed plays
 * (the conductor's), and over it the place's tune, the part of the first melodic seat of the line-up,
 * whole, on one pale voice (a music box through a closed filter, so it sounds like a faded sketch of the
 * tune), in time with the band, so that when the real musician joins it joins a tune already under way.
 * The level follows the band's mean charge (`humRules.ts`). Off unless a show turns it on.
 */

import { compileSeats, type CompiledLine } from './compiledScore';
import { NOTE_GAIN } from './conductorTuning';
import type { Conductor } from './Conductor';
import { Harmony } from './Harmony';
import { HUM_START, meanOf, stepHum, type HumState } from './humRules';
import type { InstrumentPlayer } from './instrumentPlayer';
import type { OrchestraGraph } from './OrchestraGraph';
import type { InstrumentId } from './score.types';

/** The pale voice. */
export const HUM_INSTRUMENT: InstrumentId = 'syn_musicbox';
/** The mix channel the hum plays on. */
export const HUM_CHANNEL = 'hum';
/** How loud the pale voice's notes are, before the level: set from the offline renders (`__renderHum`) so a pale opening sits at a quarter to a third of the Garden's opening four. */
export const HUM_NOTE_LEVEL = 1.3;
/** The filter that makes it a sketch: a low-pass this closed, Hz, and its resonance. */
export const HUM_LOWPASS_HZ = 2600;
export const HUM_LOWPASS_Q = 0.4;
/** The pale voice sits in this range, MIDI: the lead's own floor, kept between these. */
export const HUM_FLOOR_MIN = 67;
export const HUM_FLOOR_MAX = 74;
/** A held hum note stops just short of the next so it re-articulates. */
const HUM_LEGATO = 0.92;
/** The longest a frame may count as, seconds (a stalled tab must not jump the level). */
const MAX_DT_SECONDS = 0.1;

/** The line a score's hum plays: the first seat (in line-up order) whose part has a written tune, else the first pitched seat; null when there is none. */
export function humLineOf(conductor: Conductor): { line: CompiledLine; floor: number } | null {
  const seats = compileSeats(conductor.score, conductor.score.lineup.length, conductor.metre);
  const tuneful = (kinds: readonly string[]): boolean => kinds.includes('degree');
  const kindsOf = (seat: (typeof seats)[number]): string[] =>
    seat.full.bars.flatMap((bar) => bar.map((event) => event.kind));
  const lead =
    seats.find((seat) => tuneful(kindsOf(seat))) ?? seats.find((seat) => !seat.percussive);
  if (!lead) return null;
  const floor = Math.min(HUM_FLOOR_MAX, Math.max(HUM_FLOOR_MIN, lead.part.floor));
  return { line: lead.full, floor };
}

export class HumDirector {
  /** A show sets this before its round starts. */
  enabled = false;
  /** A multiple on the pale voice's level (the Carnival lifts it on a handheld, whose speaker hears little else of a world's opening, and sets it to 0 once the player plays the tune). */
  boost = 1;
  /** The pale voice, and whether it holds each note its written length (a music box cannot; the Carnival hums on a held "ooh"). */
  voice: InstrumentId = HUM_INSTRUMENT;
  holdNotes = false;
  private _line: CompiledLine | null = null;
  private _floor = HUM_FLOOR_MIN;
  private _harmony: Harmony | null = null;
  private _filter: BiquadFilterNode | null = null;
  private _state: HumState = HUM_START;
  private _lastTime = 0;

  constructor(private readonly _bank: InstrumentPlayer) {}

  /** A new round is seated: choose the tune, build the filter and open the channel at the fullest. */
  reset(graph: OrchestraGraph, conductor: Conductor, ctx: BaseAudioContext): void {
    this._state = HUM_START;
    this._lastTime = ctx.currentTime;
    this._line = null;
    this._filter = null;
    if (!this.enabled) return;
    const found = humLineOf(conductor);
    if (!found) return;
    this._line = found.line;
    this._floor = found.floor;
    this._harmony = new Harmony(conductor.score, conductor.metre);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = HUM_LOWPASS_HZ;
    filter.Q.value = HUM_LOWPASS_Q;
    filter.connect(graph.channel(HUM_CHANNEL, 0, HUM_START.level));
    this._filter = filter;
  }

  /** Once a frame: moves the hum's level with the band's mean charge. */
  mix(graph: OrchestraGraph, charges: readonly number[], now: number): void {
    if (!this._line) return;
    const dt = Math.min(MAX_DT_SECONDS, Math.max(0, now - this._lastTime));
    this._lastTime = now;
    this._state = stepHum(this._state, meanOf(charges), dt);
    graph.setLevel(HUM_CHANNEL, this._state.level);
  }

  /** The level the hum is at now, 0 to 1 (for the debug hooks and tests). */
  get level(): number {
    return this._line ? this._state.level : 0;
  }

  /** Schedules the hum's note on `step`, if there is one and the hum is not gone. */
  schedule(ctx: BaseAudioContext, conductor: Conductor, step: number, time: number): void {
    const line = this._line;
    const filter = this._filter;
    const harmony = this._harmony;
    if (!line || !filter || !harmony || this._state.level < 0.01 || this.boost <= 0) return;
    const bar = Math.floor(step / conductor.metre.stepsPerBar) % line.bars.length;
    const stepInBar = step % conductor.metre.stepsPerBar;
    for (const event of line.bars[bar] ?? []) {
      if (event.step !== stepInBar) continue;
      const midi = harmony.pitchOf(event, this._floor, step);
      const gain =
        NOTE_GAIN * HUM_NOTE_LEVEL * this.boost * event.velocity * (conductor.score.trim ?? 1);
      const hold = event.lengthSteps * conductor.stepSeconds * HUM_LEGATO;
      this._bank.play(ctx, filter, this.voice, midi, time, {
        gain,
        ...(this.holdNotes ? { holdSeconds: hold } : {}),
      });
    }
  }
}
