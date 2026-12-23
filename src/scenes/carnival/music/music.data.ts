/** Every number of the Carnival's music: the band's seats, how a splat sounds, how the boss drums. The build (the tune and the layers) is `build.data.ts`. */

/** The share of a band held back for the end (the burst plays all of it). */
export const RESERVED_SHARE = 0.2;
/** A handheld plays at most this many musicians. */
export const LOW_POWER_BAND = 10;
/** Boss health shares at which the arrangement grows: below the first, more of the band; below the second, all of it. */
export const BOSS_PHASE_SHARES: readonly [number, number] = [2 / 3, 1 / 3];
/** Three or more singers at their showpiece keep at least this share of the band's layers, for keeps. */
export const SINGERS_BAND_SHARE = 0.6;

/**
 * The band's own level follows how many play (the band's mix is limited, so more players alone make it only a
 * little louder): this share of full at none, rising by `span` to the whole band before the burst, so the band
 * the player builds is heard growing and heard thinning; under the boss `boss` of that (his drums, on the clear
 * channel, stay where they are, and the burst is plainly bigger); the burst plays at full.
 */
export const BAND_TRIM = { floor: 0.6, span: 0.3, step: 0.02, ms: 300, boss: 0.72 } as const;

/** A joined musician plays this charge: the full written part, never the ornament (a flourish for each seat at once is a wall of sound). */
export const JOINED_CHARGE = 0.8;
/** The most musicians whose entrance call is sounded in one frame; the rest simply appear. */
export const MAX_CALLS_PER_FRAME = 2;

/** Where a splash's size moves its sound: bigger things lower, smaller higher (semitones). */
export const SPLAT = {
  bigPx: 200,
  bigShift: -7,
  smallPx: 100,
  smallShift: 5,
} as const;

/** What a splash sounds like (`voiceFor.ts`), and the palette role that doubles the tune's note for it: soft things pluck, hard things tap, treasure and flying things chime, thieves knock, heavy things thump on a drum. */
export type VoiceId = 'soft' | 'hard' | 'treasure' | 'air' | 'sneak' | 'heavy';
export interface VoiceSpec {
  readonly role: 'pluck' | 'tap' | 'chime' | 'knock' | 'thump';
}
export const VOICES: Readonly<Record<VoiceId, VoiceSpec>> = {
  soft: { role: 'pluck' },
  hard: { role: 'tap' },
  treasure: { role: 'chime' },
  air: { role: 'chime' },
  sneak: { role: 'knock' },
  heavy: { role: 'thump' },
};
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
  /** After a planned closing chord the theme comes in this long after it lands (it has rung and the roll-call has run), ms. */
  themeAfterChordMs: 1500,
  /** A world left with no planned chord (it lands as the scene goes): the theme this long after, ms. */
  themeAfterMs: 650,
  /** The theme fades in over this long, ms. */
  themeFadeMs: 450,
  /** The theme goes out as the next world's hum takes over, ms. */
  themeOutMs: 350,
} as const;

/** How the band plays, seat by seat: ornaments on a streak, a softer band when the player is idle, light in a hush. */
export const EXPRESSION = {
  /** A streak of this many splats lifts one musician (one with an ornament written) to its ornament, of this many two. Never on a handheld. */
  ornamentAt: [4, 8] as readonly number[],
  /** Splats closer together than this are one streak, ms; the lift outlasts the streak by `ornamentHoldMs`. */
  streakGapMs: 1100,
  ornamentHoldMs: 2500,
  /** After this long with no splat the band softens: past the first `idleKeeps`, musicians play their light part. */
  idleMs: 4000,
  idleKeeps: 4,
  /** What a softened or hushed musician plays (the light part), and a lifted one (the ornament too). */
  lightCharge: 0.3,
  ornamentCharge: 1,
} as const;

/** A lost heart: the band under water for a moment, the newest musician away for two bars, and an "ouch" in key. */
export const HURT = {
  plunge: { depth: { hz: 500, level: 0.85 }, attackS: 0.04, holdS: 0.25, releaseS: 0.6 },
  /** A musician is away this many bars; each heart lost while one is away takes the next newest, at most `maxAway`; the first `keep` never go. */
  awayBars: 2,
  maxAway: 3,
  keep: 1,
  /** Two falling notes, low, on the band's knock. */
  ouch: { tones: [2, 0] as readonly number[], floor: 55, gain: 0.26 },
} as const;

/** Held under water: the cage's hush, a knock-out, one heart left (seconds in and out). */
export const HOLD = {
  hush: { depth: { hz: 900, level: 0.55 }, inS: 0.7, outS: 0.1 },
  knockedOut: { depth: { hz: 650, level: 0.5 }, inS: 0.3, outS: 0.6 },
  lowHearts: { depth: { hz: 2600, level: 0.92 }, inS: 0.6, outS: 0.6 },
} as const;

/** The climax: the cage, the burst, the cadence, the roll-call. */
export const CLIMAX = {
  /** The cage's heartbeat quickens through these grids (beats between beats) as its ring runs out; its dub a gesture after; a soft knock on the home note keeps it on a phone's speaker. */
  heartBeats: [2, 1, 0.5] as readonly number[],
  heart: { thump: 0.44, boom: 0.16, boomFloor: 36, dub: 0.62, knock: 0.13, knockFloor: 55 },
  /** The caged singer pleads the tune once a bar; a crack of the bars is the next note, louder. */
  plea: { gain: 0.22, holdBeats: 1.5 },
  crack: { gain: 0.36, holdBeats: 1 },
  /** At the burst the singer carries the tune home from a beat after the fanfare, its home note held this many beats. */
  singer: { gain: 0.42, leadBeats: 1, holdBeats: 3 },
  /** The tutti plays at least this many beats before the closing chord, which lands no later than `cadenceLateMs` after its mark. */
  minTuttiBeats: 2,
  cadenceLateMs: 300,
  /** The roll-call: one note a freed singer, the run spread over `spreadMs` (no closer than `minGapMs`), each held to the run's end plus `ringMs`. */
  rollCall: { spreadMs: 1100, minGapMs: 45, ringMs: 700, gain: 0.34, startFloor: 55 },
  /** A knock-out: three falling notes on the caged singer's instrument, a beat apart. */
  knockOut: { degrees: [5, 3, 1] as readonly number[], gain: 0.3 },
} as const;
