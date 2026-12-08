/**
 * What a blaster's voice is made of: the data the player reads. A blaster is a toy super-soaker,
 * not an instrument, so a voice is characterful water and whoosh (shaped noise, a little pitch,
 * pulsing where it suits), never a tune.
 */

/** The colour of the noise a voice starts from: white is a bright hiss, pink softer, brown a low rumble. */
export type NoiseColour = 'white' | 'pink' | 'brown';

/** How a spray pulses in loudness. */
export interface PulseSpec {
  /**
   * `steady`: a regular wave, `hz` times a second. `random`: a new random loudness `hz` times a
   * second (bubbles popping, slime glugging, lightning crackling). `beat`: `hz` pulses a beat of
   * the band's music, started on a beat, so a sprinkler ticks in time.
   */
  readonly kind: 'steady' | 'random' | 'beat';
  readonly hz: number;
  /** How far the loudness dips between pulses, 0 (none) to 1 (to silence). */
  readonly depth: number;
  /** The wave of a `steady` or `beat` pulse: a square one ticks, a sine one breathes. */
  readonly shape?: OscillatorType;
}

/** A steady tone under the noise (a laser's hum). */
export interface HumSpec {
  readonly type: OscillatorType;
  readonly hz: number;
  /** Loudness against the noise's. */
  readonly level: number;
  readonly vibratoHz: number;
  /** How far the vibrato swings the pitch, in Hz. */
  readonly vibratoDepthHz: number;
}

/** The continuous spray while the water is on. */
export interface SpraySpec {
  readonly noise: NoiseColour;
  readonly highpassHz: number;
  readonly centreHz: number;
  readonly q: number;
  /** The colour's drift: how often the band's centre swings, and how far (Hz). Sawtooth rises and falls away (a shimmer upward). */
  readonly wobbleHz: number;
  readonly wobbleDepthHz: number;
  readonly wobbleShape?: OscillatorType;
  readonly pulse?: PulseSpec;
  readonly hum?: HumSpec;
  /** Loudness against the plain water hiss at the same setting (levelled by `renderBlasterVoices`). */
  readonly level: number;
}

/** A pitched blip that rides a blast. */
export interface ToneSpec {
  readonly type: OscillatorType;
  readonly fromHz: number;
  readonly toHz: number;
  /** Loudness against the blast's noise. */
  readonly level: number;
}

/** The one-shot of a tap blast. */
export interface BlastSpec {
  readonly noise: NoiseColour;
  /** The noise band's centre at the start and the end of a grain, Hz. */
  readonly fromHz: number;
  readonly toHz: number;
  readonly q: number;
  /** How long one grain lasts, and how fast it comes up, seconds. */
  readonly seconds: number;
  readonly attack: number;
  /** How many grains, `gapSeconds` apart; each later one is `climb` times higher (1 for none) with a little chance in it. */
  readonly grains: number;
  readonly gapSeconds: number;
  readonly climb: number;
  readonly tone?: ToneSpec;
  /** Loudness against the plain water blast (levelled by `renderBlasterVoices`). */
  readonly level: number;
}

export interface BlasterVoice {
  readonly spray: SpraySpec;
  readonly blast: BlastSpec;
}

/** The twelve sound families. */
export type VoiceFamilyId =
  | 'water'
  | 'bubbles'
  | 'glug'
  | 'tinkle'
  | 'sparkle'
  | 'crackle'
  | 'roar'
  | 'heavy'
  | 'whoosh'
  | 'hum'
  | 'sprinkler'
  | 'steam';
