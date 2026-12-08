/** The wake-up call: what a sleeping musician plays the instant it is first splashed (see `WAKE_CALL_*`). */

import type { CompiledSeat } from './compiledScore';
import {
  playDoubled,
  voiceFloor,
  voiceOf,
  WAKE_CALL_GAIN,
  WAKE_CALL_HELD,
  WAKE_CALL_STRUCK_TONES,
} from './conductorTuning';
import type { InstrumentPlayer } from './instrumentPlayer';
import { stackedTone, type Chord } from './theory';

/** Everything the call needs besides the seat: where it plays, in what chord, how fast and how loud. */
export interface WakeCallSetting {
  readonly dest: AudioNode;
  readonly harmony: Chord;
  /** Seconds in a quarter-beat. */
  readonly gesture: number;
  /** The band's volume trim. */
  readonly trim: number;
  readonly time: number;
}

/**
 * Plays `seat`'s wake-up call: a held instrument sings two notes, short then
 * long; a struck one runs up the chord and lands the last note hardest.
 */
export function playWakeCall(
  bank: InstrumentPlayer,
  ctx: BaseAudioContext,
  seat: CompiledSeat,
  setting: WakeCallSetting,
): void {
  const { part } = seat;
  const { dest, harmony, gesture, time } = setting;
  const gain = WAKE_CALL_GAIN * part.level * setting.trim;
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
