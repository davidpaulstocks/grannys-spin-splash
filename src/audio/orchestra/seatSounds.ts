/**
 * What one seat plays outside its written part: the answer to a squirt, the
 * wake-up call, and the flourish when it reaches full speed. Free functions
 * over a `SeatSound` (the conductor builds one), so `Conductor.ts` stays the
 * algorithm.
 */

import type { CompiledSeat } from './compiledScore';
import {
  playDoubled,
  SPRAY_CONTOUR,
  SPRAY_GAIN,
  SPRAY_HOLD_GESTURES,
  voiceFloor,
  voiceOf,
  WAKE_CALL_GAIN,
  WAKE_CALL_HELD,
  WAKE_CALL_STRUCK_TONES,
} from './conductorTuning';
import {
  ENTRANCE_FLOURISH_GAIN,
  FLOURISH_RUN_STEP_GESTURES,
  FLOURISH_RUN_TONES,
  FLOURISH_SWELL,
} from './entrance.data';
import { softLimit, sprayPitch } from './entrance';
import type { InstrumentPlayer } from './instrumentPlayer';
import type { PatternEvent } from './pattern';
import { stackedTone, type Chord } from './theory';

/** Everything a seat's sound needs: its seat, where it plays, the chord and the band's clock and trim. */
export interface SeatSound {
  readonly bank: InstrumentPlayer;
  readonly ctx: BaseAudioContext;
  readonly seat: CompiledSeat;
  readonly dest: AudioNode;
  readonly harmony: Chord;
  /** Seconds in a quarter-beat. */
  readonly gesture: number;
  readonly stepSeconds: number;
  /** The band's volume trim. */
  readonly trim: number;
  readonly time: number;
  /** MIDI pitch of a written event of the seat's part on this step, floored (the harmony's `pitchOf`). */
  readonly pitchOf: (event: PatternEvent, floor: number) => number;
}

/** One spray note: a chord tone chosen by `counter`, `level` of the usual gain, an octave up on a busy band (`busy`). */
export function playSpray(sound: SeatSound, counter: number, level: number, busy: number): void {
  const { seat, bank, ctx, dest, time } = sound;
  const { part } = seat;
  const contour = SPRAY_CONTOUR[counter % SPRAY_CONTOUR.length] ?? 0;
  const written = seat.percussive ? 0 : stackedTone(sound.harmony, contour, voiceFloor(part));
  const options = {
    gain: SPRAY_GAIN * level * part.level * sound.trim,
    ...(part.sustain ? { holdSeconds: SPRAY_HOLD_GESTURES * sound.gesture } : {}),
  };
  const midi = sprayPitch(written, busy);
  playDoubled(bank, ctx, dest, voiceOf(part), midi, time, options, part.detuneCents);
}

/**
 * The seat's wake-up call: a held instrument sings two notes, short then
 * long; a struck one runs up the chord and lands the last note hardest.
 * `gainMultiple` is the entrance's lift; a loud call is soft-limited.
 */
export function playWakeCall(sound: SeatSound, gainMultiple = 1): void {
  const { seat, bank, ctx, dest, harmony, gesture, time } = sound;
  const { part } = seat;
  const gain = softLimit(WAKE_CALL_GAIN * part.level * sound.trim * gainMultiple);
  if (part.sustain) {
    for (const note of WAKE_CALL_HELD) {
      const midi = stackedTone(harmony, note.tone, voiceFloor(part));
      const at = time + note.atGesture * gesture;
      const options = { gain, holdSeconds: note.holdGestures * gesture };
      playDoubled(bank, ctx, dest, part.instrument, midi, at, options, part.detuneCents);
    }
    return;
  }
  WAKE_CALL_STRUCK_TONES.forEach((tone, i) => {
    const midi = seat.percussive ? 0 : stackedTone(harmony, tone, voiceFloor(part));
    // The last note lands hardest, so the call reads as a little "ta-da".
    const accent = i === WAKE_CALL_STRUCK_TONES.length - 1 ? 1 : 0.8;
    const options = { gain: gain * accent };
    playDoubled(
      bank,
      ctx,
      dest,
      voiceOf(part),
      midi,
      time + i * gesture,
      options,
      part.detuneCents,
    );
  });
}

/**
 * The flourish when a musician first reaches full speed: its ornament's
 * first bar if it has one, else an upward run through the chord (struck) or a
 * swell on the fifth and the octave (held), starting on `time`.
 */
export function playFlourish(sound: SeatSound, gainMultiple = 1): void {
  const { seat, bank, ctx, dest, harmony, gesture, time } = sound;
  const { part } = seat;
  const gain =
    softLimit(WAKE_CALL_GAIN * part.level * sound.trim * gainMultiple) * ENTRANCE_FLOURISH_GAIN;
  const bar = seat.ornament?.bars[0];
  if (seat.ornament && bar && bar.length > 0) {
    const first = bar[0]?.step ?? 0;
    const line = seat.ornament.line;
    for (const event of bar) {
      const at = time + (event.step - first) * sound.stepSeconds;
      const midi = sound.pitchOf(event, line.floor);
      const held = line.sustain ?? part.sustain;
      const options = {
        gain: gain * event.velocity,
        ...(held ? { holdSeconds: event.lengthSteps * sound.stepSeconds } : {}),
      };
      playDoubled(bank, ctx, dest, line.instrument, midi, at, options, part.detuneCents);
    }
    return;
  }
  if (part.sustain) {
    for (const note of FLOURISH_SWELL) {
      const midi = stackedTone(harmony, note.tone, voiceFloor(part));
      const options = { gain, holdSeconds: note.holdGestures * gesture };
      const at = time + note.atGesture * gesture;
      playDoubled(bank, ctx, dest, part.instrument, midi, at, options, part.detuneCents);
    }
    return;
  }
  FLOURISH_RUN_TONES.forEach((tone, i) => {
    const midi = seat.percussive ? 0 : stackedTone(harmony, tone, voiceFloor(part));
    const rising = 0.7 + (0.3 * i) / (FLOURISH_RUN_TONES.length - 1);
    const at = time + i * FLOURISH_RUN_STEP_GESTURES * gesture;
    const options = { gain: gain * rising };
    playDoubled(bank, ctx, dest, voiceOf(part), midi, at, options, part.detuneCents);
  });
}
