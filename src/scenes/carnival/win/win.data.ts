/**
 * Every number of the Carnival's end of a place (docs/CARNIVAL_WIN_MOMENT.md; factor `win`), as one
 * list of beats, one idea each and in order. The owner, 23 December: "there's a lot going on on that
 * screen, because it shows two or three different ways of viewing progress... could it be simpler?"
 *  1. freed: the singer swells out of the cage in one star burst and hops; one coin spins to the
 *     counter; the singer drops into the band's pip (N/25);
 *  2. next: one progress picture, the painted map card: the place just freed colours in and Granny's
 *     bus drives on to the next place, where the next villain waits with the next singer caged; the
 *     pip ticks and pulses once beside it;
 *  3. go: the card is flown into and the next world is there.
 * Never two progress pictures at once (`beatRules.mostAtOnce`), 2.4 s at most (it was 3.2 s; playtest 25f:
 * a player left during the end of a place, so the beats were compressed by about a quarter), a press skips to the
 * flight, nothing waits for a press. The welcome back is the same card alone.
 */

import { cueEnd, totalMs, type BeatSpec, type CueSpec, type PartKind } from './beatRules';
import { LIGHT_TIME, UPLIFT_TIME, WHEEL_TIME } from '../wheel/wheel.data';

/** Everything the end of a place and the welcome back can show. */
export type WinPart = 'burst' | 'singer' | 'coin' | 'pip' | 'card' | 'world';

/** What each part is to the one-idea rule: the map card is the one progress picture; the pip is a small accent beside it. */
export const PART_KIND: Readonly<Record<WinPart, PartKind>> = {
  burst: 'hero',
  singer: 'hero',
  coin: 'accent',
  pip: 'accent',
  card: 'progress',
  world: 'world',
};

/** The end of a place: three beats. */
export const WIN_BEATS: readonly BeatSpec<WinPart>[] = [
  { id: 'freed', ms: 800, shows: ['burst', 'singer', 'coin', 'pip'] },
  { id: 'next', ms: 1100, shows: ['card', 'pip'] },
  { id: 'go', ms: 500, shows: ['card', 'world'] },
];

/** The end of a place under the wheel (the `wheel` arm): the same three beats, the card beat holding the whole wheel: a wait for a pull, the spin, the landing and the map flight. */
export const WHEEL_BEATS: readonly BeatSpec<WinPart>[] = [
  { id: 'freed', ms: 800, shows: ['burst', 'singer', 'coin', 'pip'] },
  {
    id: 'next',
    ms: WHEEL_TIME.idleMs + WHEEL_TIME.spinMs + WHEEL_TIME.landMs + WHEEL_TIME.flightMs,
    shows: ['card', 'pip'],
  },
  { id: 'go', ms: 500, shows: ['card', 'world'] },
];

/** The same under the uplifted wheel: a longer card beat for the spin through many worlds and the aeroplane's flight over the map. */
export const UPLIFT_BEATS: readonly BeatSpec<WinPart>[] = [
  { id: 'freed', ms: 600, shows: ['burst', 'singer', 'coin', 'pip'] },
  {
    id: 'next',
    ms: UPLIFT_TIME.idleMs + UPLIFT_TIME.spinMs + UPLIFT_TIME.landMs + UPLIFT_TIME.flightMs,
    shows: ['card', 'pip'],
  },
  { id: 'go', ms: 300, shows: ['card', 'world'] },
];

/** The same on a slow device: no flight over the map. */
export const LIGHT_BEATS: readonly BeatSpec<WinPart>[] = UPLIFT_BEATS.map((b) =>
  b.id === 'next' ? { ...b, ms: LIGHT_TIME.idleMs + LIGHT_TIME.spinMs + LIGHT_TIME.landMs } : b,
);

/** The wheel's time zero on the moment's clock: when the card beat begins. */
export const WHEEL_T0_MS = 800;

/** The same under the uplifted wheel (its first beat is shorter). */
export const UPLIFT_T0_MS = 600;

/** At the journey's end there is no next place and no card: the singer is freed, then it all closes. */
export const LAST_BEATS: readonly BeatSpec<WinPart>[] = [
  { id: 'freed', ms: 800, shows: ['burst', 'singer', 'coin', 'pip'] },
  { id: 'close', ms: 700, shows: ['pip'] },
];

/** The cues inside the beats (ms from their beat's start). */
export const WIN_CUES = {
  /** The singer swells from the cage's place to the middle of the stage; the star behind it flashes and fades. */
  pop: { beat: 'freed', at: 0, ms: 300 },
  flash: { beat: 'freed', at: 0, ms: 700 },
  /** It hops for joy. */
  hop: { beat: 'freed', at: 300, ms: 260 },
  /** One coin spins out of the burst to the counter, landing with the closing chord. */
  coin: { beat: 'freed', at: 200, ms: 480 },
  /** The pip pops up under the singer, which then drops into it. */
  pipIn: { beat: 'freed', at: 450, ms: 150 },
  toPip: { beat: 'freed', at: 560, ms: 240 },
  /** The pip ticks to the new count and pulses, once. */
  pulse: { beat: 'next', at: 0, ms: 300 },
  /** The map card comes in, the next villain on it with the next singer caged. */
  cardIn: { beat: 'next', at: 0, ms: 280 },
  villain: { beat: 'next', at: 120, ms: 240 },
  /** Colour floods the place just freed; Granny's bus drives the road to the next place. */
  bloom: { beat: 'next', at: 200, ms: 340 },
  bus: { beat: 'next', at: 340, ms: 700 },
  /** The card is flown into until the next world fills the screen; the pip leaves as it begins. */
  dive: { beat: 'go', at: 0, ms: 500 },
  pipOut: { beat: 'go', at: 0, ms: 160 },
  /** At the journey's end: everything fades together. */
  close: { beat: 'close', at: 420, ms: 280 },
} as const satisfies Record<string, CueSpec>;

/** How long a part takes to leave after its last beat (the pip goes as the flight begins). */
export const WIN_FADE_OUT: Partial<Record<WinPart, number>> = { pip: WIN_CUES.pipOut.ms };

/** A press before the guard is the last shot's own; a skipped moment's last beat takes this long. */
export const WIN_SKIP = { guardMs: 300, goMs: 350 } as const;

/** The longest the end of a place may take (the owner's "simpler" includes "shorter"). */
export const WIN_CAP_MS = 2400;

/** The welcome back, once a session to a returning player: the card of the hop into the place, then the flight. */
export const WELCOME_BEATS: readonly BeatSpec<WinPart>[] = [
  { id: 'card', ms: 750, shows: ['card'] },
  { id: 'go', ms: 450, shows: ['card', 'world'] },
];

export const WELCOME_CUES = {
  cardIn: { beat: 'card', at: 0, ms: 300 },
  /** The bus rolls onto the place Granny is at. */
  bus: { beat: 'card', at: 180, ms: 480 },
  dive: { beat: 'go', at: 0, ms: 450 },
} as const satisfies Record<string, CueSpec>;

export const WELCOME_SKIP = { guardMs: 150, goMs: 300 } as const;
export const WELCOME_CAP_MS = 1200;
/** The world behind the welcome's card is dimmed this much. */
export const WELCOME_DIM = 0.45;

/** Timings other parts of the game read. */
export const WIN = {
  /** The cage's burst is held this long before the moment begins (it was 3,600 ms before the moment existed). */
  burstHoldMs: 900,
  /** The whole moment. */
  totalMs: totalMs(WIN_BEATS),
} as const;

/** When the singer lands in the band's pip (the roll-call plays). */
export const STAMP_AT_MS = cueEnd(WIN_BEATS, WIN_CUES.toPip);

/** When the coin reaches the counter: the climax's closing chord lands here. */
export const CADENCE_AT_MS = cueEnd(WIN_BEATS, WIN_CUES.coin);

/** Stars for a place: three, less one for each time its villain won a round of the fight (never under one). */
export const STARS = { most: 3, least: 1 } as const;

/** Depths: everything sits under Granny's launcher (40) and the HUD (70), over the world and its effects (30). */
export const WIN_DEPTH = {
  dim: 31,
  rays: 32,
  card: 33,
  world: 34,
  tint: 35,
  pip: 36,
  hero: 37,
  fx: 38,
} as const;

/** Looks. */
export const WIN_LOOK = {
  dimAlpha: 0.62,
  /** The singer's hop, px, and the arc of its drop into the pip. */
  hopPx: 46,
  dropArcPx: 70,
  /** The star burst behind the singer: the star's size as a share of the singer's height, and how far it swells as it fades. */
  starShare: 1.15,
  starGrow: 0.5,
  /** The pip's pulse when it ticks (a share of its size). */
  pipPulse: 0.35,
  /** The colour brush: the radius of the flood round a freed place and of the bus's trail, as shares of the card's width. */
  bloomShare: 0.2,
  trailShare: 0.1,
  /** The bus's length and the villain's height, as shares of the card's height. */
  busShare: 0.27,
  villainShare: 0.4,
  cageShare: 0.24,
  /** The gold record (or the crown) by the next place when it is a milestone, as a share of the card's height. */
  markShare: 0.14,
  /** The bus sets off from beside the place just freed and pulls up short of the next (shares of the road). */
  busFrom: 0.1,
  busTo: 0.82,
  /** The dive ends with the card this many times its size. */
  diveZoom: 6,
  /** The sky's menace a world opens under (the cold open's own tint): the last frame of the dive wears it too. */
  openTint: 0xff8a3d,
  openAlpha: 0.24,
} as const;

/** How long into a world the moment's pictures are fetched (the world's own, and the next backdrop, go first), ms. */
export const WIN_PREFETCH_MS = 5200;

/** A press on the band's pip during the end of a place opens the Band screen (off since playtest 25f: the moment is short and a throw must never open a screen). */
export const WIN_PIP_OPENS_BAND = false;
/** The wheel's jet and pointer come sooner (85 KB the two), ms. */
export const JET_PREFETCH_MS = 2000;
