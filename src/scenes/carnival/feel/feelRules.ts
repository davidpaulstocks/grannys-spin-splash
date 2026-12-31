/**
 * The feel pass's pure rules (no Phaser, no audio; unit-tested): the key's pentatonic scale, the note a
 * pop sings for its place in the chain, the gate that keeps pop notes to a few at a time, what the phone
 * buzzes for a pop, how fast the charge rumbles, and which combo step a chain has just reached.
 */

import { pitchClass, type Mode } from '../../../audio/orchestra/theory';
import { BUZZ, COMBO_TIERS, POP_SONG, type ComboTier } from './feel.data';

/** The five notes of the pentatonic scale over the key's tonic: major for the bright modes, minor for the dark. */
const MAJOR_PENTA = [0, 2, 4, 7, 9] as const;
const MINOR_PENTA = [0, 3, 5, 7, 10] as const;
/** The modes with a bright third. */
export const BRIGHT: readonly Mode[] = ['major', 'lydian', 'mixolydian'];
const OCTAVE = 12;

/** The pentatonic intervals for `mode`. */
export function pentaIntervals(mode: Mode): readonly number[] {
  return BRIGHT.includes(mode) ? MAJOR_PENTA : MINOR_PENTA;
}

/** The key's pentatonic scale as MIDI notes, rising from the tonic at or above `floor`, `steps` of them. */
export function pentaScale(tonic: string, mode: Mode, steps: number, floor: number): number[] {
  const pc = pitchClass(tonic);
  const base = floor + ((((pc - floor) % OCTAVE) + OCTAVE) % OCTAVE);
  const iv = pentaIntervals(mode);
  return Array.from({ length: steps }, (_, i) => {
    const step = iv[i % iv.length] ?? 0;
    return base + step + Math.floor(i / iv.length) * OCTAVE;
  });
}

/** The key's home chord climbing from the tonic at or above `floor`: root, third, fifth, octave, then on up, `steps` notes. */
export function homeRun(tonic: string, mode: Mode, steps: number, floor: number): number[] {
  const pc = pitchClass(tonic);
  const base = floor + ((((pc - floor) % OCTAVE) + OCTAVE) % OCTAVE);
  const third = BRIGHT.includes(mode) ? 4 : 3;
  const tones = [0, third, 7];
  return Array.from(
    { length: steps },
    (_, i) => base + (tones[i % 3] ?? 0) + Math.floor(i / 3) * OCTAVE,
  );
}

/** The note a pop at chain `chain` (1 for a lone pop) sings: up the scale, back to the bottom after `climb`. */
export function popMidi(scale: readonly number[], chain: number): number {
  const n = Math.max(1, Math.min(scale.length, POP_SONG.climb));
  const i = (Math.max(1, Math.floor(chain)) - 1) % n;
  return scale[i] ?? scale[0] ?? POP_SONG.floor;
}

/** How loud a pop at chain `chain` is. */
export function popGain(chain: number): number {
  const links = Math.max(0, Math.floor(chain) - 1);
  return Math.min(POP_SONG.gainMax, POP_SONG.gain + POP_SONG.gainPerLink * links);
}

/** Keeps the pops' notes to `max` ringing at once and never two within `minGapMs`. */
export class VoiceGate {
  private readonly _ends: number[] = [];
  private _last = Number.NEGATIVE_INFINITY;

  constructor(
    private readonly _max: number = POP_SONG.maxVoices,
    private readonly _minGapMs: number = POP_SONG.minGapMs,
    private readonly _ringMs: number = POP_SONG.ringMs,
  ) {}

  /** A note wants to sound at `nowMs`: true (and counted) when it may. */
  take(nowMs: number): boolean {
    if (nowMs - this._last < this._minGapMs) return false;
    for (let i = this._ends.length - 1; i >= 0; i--)
      if ((this._ends[i] ?? 0) <= nowMs) this._ends.splice(i, 1);
    if (this._ends.length >= this._max) return false;
    this._ends.push(nowMs + this._ringMs);
    this._last = nowMs;
    return true;
  }

  /** Notes ringing at `nowMs`. */
  ringing(nowMs: number): number {
    return this._ends.filter((e) => e > nowMs).length;
  }
}

/** What the phone buzzes for a pop while the combo is `chain` long: a length, or a short pattern. */
export function popBuzz(chain: number): number | readonly number[] {
  if (chain >= BUZZ.burstFrom) return BUZZ.burst;
  if (chain >= BUZZ.chainFrom) return BUZZ.chain;
  return BUZZ.pop;
}

/** The gap between the charge's rumble pulses at charge `share` (0 to 1), ms: denser as the pressure builds. */
export function chargeGapMs(share: number): number {
  const s = Math.max(0, Math.min(1, share));
  return BUZZ.chargeGapEmptyMs + (BUZZ.chargeGapFullMs - BUZZ.chargeGapEmptyMs) * s;
}

/** Keeps buzzes `minGapMs` apart. */
export class BuzzGate {
  private _last = Number.NEGATIVE_INFINITY;

  constructor(private readonly _gapMs: number = BUZZ.minGapMs) {}

  /** A buzz wants to go at `nowMs`: true (and noted) when it may. */
  take(nowMs: number, gapMs = this._gapMs): boolean {
    if (nowMs - this._last < gapMs) return false;
    this._last = nowMs;
    return true;
  }
}

/** The combo step a chain of exactly `chain` reaches (it reaches each on the way up), or null. */
export function tierAt(chain: number, tiers: readonly ComboTier[] = COMBO_TIERS): ComboTier | null {
  return tiers.find((t) => t.at === chain) ?? null;
}

/** The camera lean: the scroll that moves the view's centre `share` of the way toward (x, y). */
export function leanScroll(
  scrollX: number,
  scrollY: number,
  camW: number,
  camH: number,
  x: number,
  y: number,
  share: number,
): { x: number; y: number } {
  const cx = scrollX + camW / 2;
  const cy = scrollY + camH / 2;
  return { x: scrollX + (x - cx) * share, y: scrollY + (y - cy) * share };
}

/** The finishing blow's hold: how much freeze is still to run when it is seen `seenMs` after the defeat, and the slow-mo after it. */
export function finishHold(
  seenMs: number,
  low: boolean,
  freezeMs: number,
  slowMs: number,
): { freezeMs: number; slowMs: number } {
  return { freezeMs: Math.max(0, freezeMs - Math.max(0, seenMs)), slowMs: low ? 0 : slowMs };
}
