/**
 * The conductor's levels, timings and small helpers, kept apart from the
 * scheduling so `Conductor.ts` reads as the algorithm. Lengths marked
 * "gestures" are counted in quarter-beats (`Metre.gestureSeconds`), so a
 * flourish is as brisk in 6/8 as in 4/4.
 */

import { MAX_SPINNER_SPEED, SPINNER_STATE_THRESHOLDS } from '../../entities/spinner/spinner.data';
import type { InstrumentNote, InstrumentPlayer } from './instrumentPlayer';
import type { OrchestraGraph } from './OrchestraGraph';
import type { InstrumentId, Line, Part } from './score.types';
import type { ChannelRoute } from './effects';

/** A spinner's charge (0–1) at which its musician plays the full part, and then adds the ornament. */
export const TIER_FULL_PART = SPINNER_STATE_THRESHOLDS.medium / MAX_SPINNER_SPEED;
export const TIER_ORNAMENT = SPINNER_STATE_THRESHOLDS.full / MAX_SPINNER_SPEED;

/** Overall note level. Calibrated by offline render so a full wall peaks just under the limiter. */
export const NOTE_GAIN = 0.5;
export const LIGHT_VELOCITY = 0.72;
/** Players, not a sequencer: each note lands up to this late and varies this much in loudness. */
export const HUMANISE_SECONDS = 0.007;
export const HUMANISE_VELOCITY = 0.12;
/** A bowed note stops just short of the next one so repeated notes re-articulate. */
export const SUSTAIN_LEGATO = 0.94;

/** Spray notes climb and fall through the chord: root, third, fifth, octave, fifth, third. */
export const SPRAY_CONTOUR = [0, 1, 2, 4, 2, 1] as const;
/**
 * Loud enough to be unmistakably "that spinner's instrument" — it was 0.34,
 * and the first listening note was that hitting a spinner "doesn't obviously
 * play the notes from that instrument".
 */
export const SPRAY_GAIN = 0.62;
/**
 * A bowed or blown instrument answers a squirt bowed or blown: its squirt
 * note is held this many gestures, long enough to hear the bow or the
 * breath. A plucked violin, a plucked cello, a harp and a marimba are all
 * plinks; a bowed cello and a flute are not.
 */
export const SPRAY_HOLD_GESTURES = 2.4;

/**
 * The wake-up call: what a sleeping musician plays the instant it is first
 * splashed, alone and in its own voice. A struck instrument runs up the
 * chord — root, fifth, octave, a gesture apart. A held one sings two notes,
 * short then long: "da-daaa".
 */
export const WAKE_CALL_STRUCK_TONES = [0, 2, 4] as const;
export const WAKE_CALL_HELD = [
  { tone: 0, atGesture: 0, holdGestures: 1.7 },
  { tone: 2, atGesture: 2, holdGestures: 5 },
] as const;
export const WAKE_CALL_GAIN = 0.9;

/** A one-off note outside the written parts; `tone` is a stacked chord-tone index. */
export interface StingerOptions {
  readonly tone?: number;
  /** An absolute MIDI note: played as it is, in place of a chord tone. */
  readonly midi?: number;
  readonly floor?: number;
  readonly gain: number;
  readonly holdSeconds?: number;
  readonly tonic?: boolean;
  /** 0–1: play through the guitar amp (a rock band's lead guitar fanfare). */
  readonly drive?: number;
  /** The channel to play on (it must exist already for its own route to hold), else the stingers' own. */
  readonly channel?: string;
}

export const STINGER_CHANNEL = 'stinger';
export const STINGER_AMP_CHANNEL = 'stinger:amp';
/** A stinger channel spared the band's duress and trim: a cue that stays clear over a muffled band. */
export const CLEAR_CHANNEL = 'stinger:clear';
export const CLEAR_ROUTE = { bypassDuck: true, delaySend: false, clear: true } as const;

/**
 * The instrument that answers a squirt. A held part always answers in its own
 * voice; a struck part may name a companion (a drum kit answering on its
 * snare).
 */
export function voiceOf(part: Part): InstrumentId {
  return part.sustain ? part.instrument : (part.spray ?? part.instrument);
}

/** Where squirt notes are pitched: the part's own register, unless a struck part asks to answer elsewhere (a bass, an octave up). */
export function voiceFloor(part: Part): number {
  return part.sustain ? part.floor : (part.sprayFloor ?? part.floor);
}

/**
 * The channel a bed, finale or frenzy line plays on: the shared one, an amp
 * channel for a driven guitar line (one per drive setting), or its own when
 * the score's effects name it (a ducking kick in the bed).
 */
export function lineChannel(
  graph: OrchestraGraph,
  base: string,
  line: Line,
  route: ChannelRoute,
): AudioNode {
  const routed = route.bypassDuck || route.delaySend ? `${base}:${line.id ?? ''}` : base;
  const name = line.tremolo ? `${routed}:trem${line.tremolo.rateHz}:${line.tremolo.depth}` : routed;
  return line.drive
    ? graph.channel(`${name}:amp${line.drive}`, 0, 1, line.drive, route, line.tremolo)
    : graph.channel(name, 0, 1, 0, route, line.tremolo);
}

/** A detuned doubling plays at this share of the note's gain, so it thickens the note without a second voice of the same weight. */
export const DOUBLING_GAIN = 0.55;

/**
 * Plays one note and, when `detuneCents` is set, a second, quieter copy that
 * many cents sharp (a honky-tonk piano, a twelve-string guitar).
 */
export function playDoubled(
  bank: InstrumentPlayer,
  ctx: BaseAudioContext,
  dest: AudioNode,
  instrument: InstrumentId,
  midi: number,
  when: number,
  options: InstrumentNote,
  detuneCents: number | undefined,
): void {
  bank.play(ctx, dest, instrument, midi, when, options);
  if (!detuneCents) return;
  bank.play(ctx, dest, instrument, midi, when, {
    ...options,
    gain: options.gain * DOUBLING_GAIN,
    detuneCents,
  });
}

export function seatChannel(seat: number): string {
  return `seat:${seat}`;
}

export function sprayChannel(seat: number): string {
  return `spray:${seat}`;
}
