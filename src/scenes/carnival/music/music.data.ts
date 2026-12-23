/** Every number of the Carnival's music: how the band is earned and kept, how a splat sounds, how the boss drums. */

/** The share of a band held back for the end (the burst plays all of it). */
export const RESERVED_SHARE = 0.2;
/** A handheld plays at most this many musicians. */
export const LOW_POWER_BAND = 10;
/** The splat counts at which the first four musicians join, then the splat count by which the rest are in. */
export const OPENING_SPLATS: readonly number[] = [1, 3, 6, 10];
export const FULL_BAND_BY_SPLATS = 60;
/** What a cleared wave (1 to 5) guarantees, as a share of the seats that are not held back; the first always seats four. */
export const CLEAR_SHARES: readonly number[] = [0, 0.35, 0.55, 0.75, 1];
export const MIN_OPENING_SEATS = 4;
/** The calm before the boss and the boss's first phase play only this many seats: the bass and the pulse. */
export const STRIPPED_SEATS = 2;
/** Boss health shares at which the arrangement grows: below the first, half the band; below the second, all of it. */
export const BOSS_PHASE_SHARES: readonly [number, number] = [2 / 3, 1 / 3];
/** Three or more singers at their showpiece seat at least this share of the band, for keeps. */
export const SINGERS_BAND_SHARE = 0.6;

/**
 * The band's own level follows how many play (the band's mix is limited, so more players alone make it only a little
 * louder): this share of full at none, rising by `span` to the whole earned band; the burst plays at full.
 */
export const BAND_TRIM = { floor: 0.6, span: 0.25, step: 0.02, ms: 300 } as const;

/** A joined musician plays this charge: the full written part, never the ornament (a flourish for each seat at once is a wall of sound). */
export const JOINED_CHARGE = 0.8;
/** The most musicians whose entrance call is sounded in one frame; the rest simply appear. */
export const MAX_CALLS_PER_FRAME = 2;

/** Splat notes. */
export const SPLAT = {
  /** Splats this close together climb the ladder; a longer pause starts again. */
  streakGapMs: 1100,
  /** The tones a streak climbs (root, third, fifth, seventh or octave, octave). */
  ladder: [0, 1, 2, 3, 4] as readonly number[],
  /** At most this many pitched splat notes in a bar, three at one step (two on a handheld). */
  perBar: 8,
  perStep: 3,
  perStepLowPower: 2,
  /** A step this long or longer is a slow world: the note lands on the half step so the wait is never over about 100 ms. */
  slowStepSeconds: 0.15,
  /** Bigger things sound lower, smaller higher: semitones. */
  bigPx: 200,
  bigShift: -7,
  smallPx: 100,
  smallShift: 5,
} as const;

/** What a splat's voice is made of: the palette role, where it sits (MIDI floor), its level, and an extra ting on a treasure. */
export type VoiceId = 'soft' | 'hard' | 'treasure' | 'air' | 'sneak' | 'heavy';
export interface VoiceSpec {
  readonly role: 'pluck' | 'tap' | 'chime' | 'knock' | 'thump';
  readonly floor: number;
  readonly gain: number;
  readonly ting?: number;
  /** A heavy voice's low drum climbs the chord with the streak, on the palette's boom. */
  readonly boom?: number;
}
export const VOICES: Readonly<Record<VoiceId, VoiceSpec>> = {
  soft: { role: 'pluck', floor: 67, gain: 0.2 },
  hard: { role: 'tap', floor: 72, gain: 0.2 },
  treasure: { role: 'chime', floor: 79, gain: 0.17, ting: 0.1 },
  air: { role: 'chime', floor: 91, gain: 0.15 },
  sneak: { role: 'knock', floor: 55, gain: 0.2 },
  heavy: { role: 'thump', floor: 0, gain: 0.3, boom: 0.26 },
};
/** The air voice plays the band's first joined woodwind when there is one, at this floor and gain. */
export const AIR_WIND = { floor: 72, gain: 0.2 } as const;
/** The send-off of a tough target: the top chord note, a ting, and a crash if heavy. */
export const SENDOFF = { floor: 79, gain: 0.22, ting: 0.18, crash: 0.16 } as const;

/** The boss's drums. */
export const BOSS_VOICE = {
  /** The body is the bass drum with a bright stick click over it (a phone's speaker has no bass). */
  body: { thump: 0.34, click: 0.14, clickFloor: 96 },
  /** The weak point is the timpani on the root, climbing by the boss's health, a bright bell over it and a crash on every fourth. */
  weak: { boom: 0.46, bell: 0.12, bellFloor: 84, crash: 0.2, crashEvery: 4, boomFloor: 36 },
  /** A hit while he cannot be hurt: a dull, low knock. */
  muted: { gain: 0.12, floor: 55 },
  /** At most one body, muted or weak hit sounds each eighth; a crash at most a bar. */
  roll: { gain: 0.34, belowShare: 0.1 },
  /** The weak point climbs the chord with the boss's health, in these tones. */
  tones: [0, 1, 2, 4] as readonly number[],
  /** The held breath before the last crash, ms. */
  breathMs: 650,
  /** Two low notes when he lands. */
  arrival: { boom: 0.5, thump: 0.34, gapGestures: 2 },
} as const;

/** The seam between worlds. */
export const SEAM = {
  /** The theme comes in this long after the closing chord, and fades in over this long, ms. */
  themeAfterMs: 650,
  themeFadeMs: 600,
  /** The theme goes out as the next world's hum takes over, ms. */
  themeOutMs: 350,
} as const;
