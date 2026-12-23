/**
 * Every number of how taking damage FEELS in the carnival (docs/CARNIVAL_DAMAGE_FEEL.md): the thing
 * that looms and slams into Granny's hands, the shake, the red edge, the freeze, the splat on the
 * glass, the broken heart, the heartbeat at one heart, the glow of a heart won back and the beat of
 * a knock-out. Nothing here decides who is hurt (that is `jeopardyRules.ts`); it only shows it.
 *
 * Safety limits live here too: no red is ever more opaque than `FLASH.maxAlpha`, the edge never
 * flashes more than `FLASH.maxPerSecond` times in a second, and all movement is scaled by `MOTION`.
 */

import { COLOUR, shade } from '../../../utils/colour';

/** How hard a hit is: a thrown minion, the boss's own blow, or the hit that takes the last heart. */
export type ImpactKind = 'minion' | 'boss' | 'ko';

export interface ImpactSpec {
  /** Trauma added to the shake, 0 to 1 (the shake is its square, so a big hit is far bigger than a small one). */
  readonly trauma: number;
  /** The camera's first lurch along the way the hit was going, px. */
  readonly punchPx: number;
  /** The world stands still for this long, ms. */
  readonly hitStopMs: number;
  /** The red edge: its alpha at the edge nearest the hit, and how long it takes to fade, ms. */
  readonly edgeAlpha: number;
  readonly edgeMs: number;
  /** The splat's size against a plain one, and how many shards fly. */
  readonly decal: number;
  readonly shards: number;
  /** How hard Granny's hands are knocked (1 is a plain hit). */
  readonly knock: number;
  /** The thump's loudness (1 is a plain hit), the band's level while it is ducked, and how long it stays down, ms. */
  readonly thump: number;
  readonly duck: number;
  readonly duckMs: number;
  /** Vibration where the browser has it (Android; iOS Safari has none), ms on / off / on. */
  readonly vibrate: readonly number[];
}

export const IMPACT: Readonly<Record<ImpactKind, ImpactSpec>> = {
  minion: {
    trauma: 0.65,
    punchPx: 16,
    hitStopMs: 70,
    edgeAlpha: 0.35,
    edgeMs: 350,
    decal: 1,
    shards: 10,
    knock: 1,
    thump: 0.8,
    duck: 0.4,
    duckMs: 260,
    vibrate: [45],
  },
  boss: {
    trauma: 0.9,
    punchPx: 24,
    hitStopMs: 90,
    edgeAlpha: 0.35,
    edgeMs: 420,
    decal: 1.35,
    shards: 14,
    knock: 1.4,
    thump: 1,
    duck: 0.3,
    duckMs: 360,
    vibrate: [70],
  },
  ko: {
    trauma: 1,
    punchPx: 30,
    hitStopMs: 120,
    edgeAlpha: 0.35,
    edgeMs: 650,
    decal: 1.8,
    shards: 18,
    knock: 1.8,
    thump: 1.25,
    duck: 0.2,
    duckMs: 900,
    vibrate: [80, 50, 140],
  },
};

/** The shake (the trauma model of Squirrel Eiserloh's GDC 2016 talk): trauma decays, the shake is trauma squared. */
export const SHAKE = {
  /** Trauma lost a second: 0.65 is gone in 260 ms, 0.9 in 360 ms, a full 1 in 400 ms. */
  decayPerS: 2.5,
  exponent: 2,
  /** The most the picture moves, px, and rolls, rad (0.8 of a degree), at full trauma. */
  maxOffsetPx: 16,
  maxRollRad: 0.014,
  /** How fast each axis wanders, Hz (not multiples of each other, so the three never line up). */
  hzX: 19,
  hzY: 23,
  hzRoll: 13,
  /** The punch: a swing of this period that dies with this time constant and is gone after `punchMs`. */
  punchPeriodMs: 190,
  punchTauMs: 70,
  punchMs: 380,
} as const;

/** What all movement is multiplied by: a phone's is smaller, a player who asked for less motion gets a quarter and no roll. */
export const MOTION = {
  full: 1,
  lowPower: 0.75,
  reduced: 0.25,
  /** The roll's own share on a phone. */
  rollLowPower: 0.5,
  /** The `?feel=` test link may set anything from none to this. */
  overrideMax: 1.5,
} as const;

/** The red edge and the photosensitivity limits it keeps. */
export const FLASH = {
  /** No more than this many edge flashes begin in any one second (WCAG 2.3.1; hits, heartbeats and glows together). */
  maxPerSecond: 3,
  windowMs: 1000,
  /** No red at the edge is ever more opaque than this, whatever asks. */
  maxAlpha: 0.35,
  /** The edge reaches its peak in this long, then fades. */
  attackMs: 50,
  /** The edge farthest from the hit shows this share of the nearest one's alpha (the whole frame reads). */
  farWeight: 0.55,
  /** The strips reach this share of the screen's short side in from each edge (thinner on a phone; `edgeLook.ts`). */
  share: 0.3,
  shareLowPower: 0.24,
  /** They overhang the view by at least this much, px, so a shaking camera never shows their ends. */
  overhangPx: 40,
  depth: 64,
  colour: shade(COLOUR.danger, 0.72), // darker than danger, so a bright backdrop shows it too
} as const;

/** One heart left: a slow heartbeat at the screen's edge and a quiet thump. Never an alarm. */
export const LOW = {
  /** One beat a second (a slow, resting heart). */
  periodMs: 1000,
  /** Where in the beat the two bumps peak, how wide each is and how tall the second is against the first. */
  lubAt: 0.1,
  lubWidth: 0.07,
  dubAt: 0.34,
  dubWidth: 0.09,
  dubHeight: 0.6,
  /** The edge's alpha between beats and at the top of one. */
  restAlpha: 0.04,
  maxAlpha: 0.2,
  /** The thump's loudness, and how many beats are heard with no villain on stage before it goes quiet. */
  thumpGain: 0.1,
  quietAfterBeats: 6,
} as const;

/** A minion that is coming at Granny: it grows as it nears and a shadow spreads over her hands. */
export const LOOM = {
  /** Its size at the floor against its size at the play line. */
  max: 2,
  /** Slow growth first, fast at the end (the curve's power). */
  power: 1.7,
  depth: 46,
  /** The shadow over the hands: its depth (just over the rig), its darkest and its width at the floor, px. */
  shadowDepth: 41,
  shadowAlpha: 0.45,
  shadowPx: 230,
  /** A minion's picture when none is known (a forced landing in a test), px across. */
  fallbackPx: 76,
  /** At most this many are followed at once. */
  cap: 3,
  /** The floor is this far above the view's bottom edge, px (where the missile pool lands its missiles). */
  floorInsetPx: 50,
} as const;

/** The slam: the last lunge onto the hands, the flattened hold, the burst. */
export const SLAM = {
  /** The lunge from the floor line to the hands, ms. */
  inMs: 110,
  /** It grows this much more during the lunge. */
  grow: 1.5,
  /** Flattened against the hands: wider and shorter. */
  squashX: 1.3,
  squashY: 0.7,
  /** It bursts and fades in this long, swelling by this much, ms. */
  burstMs: 170,
  burstGrow: 1.35,
  /** A minion that lands while Granny cannot be hurt is flung off, ms. */
  bounceMs: 320,
  bouncePx: 260,
} as const;

/** The splat on the glass where the hit landed. */
export const DECAL = {
  depth: 63,
  /** The splat is this wide at size 1, px; it pops in and fades over a second. */
  sizePx: 210,
  popMs: 90,
  fadeMs: 1000,
  /** The white crack star under it is gone sooner. */
  crackFadeMs: 620,
  /** Drips that slide down the glass, and how far. */
  drips: 3,
  dripPx: 54,
  /** Shards: how fast they fly, how hard they fall, how long they live. */
  shardCap: 18,
  shardSpeed: 420,
  shardSpeedRange: 380,
  shardGravity: 1500,
  shardLifeMs: 620,
  colours: [COLOUR.cloud, COLOUR.sunnyGold, COLOUR.heatOrange] as readonly number[],
  splatColour: COLOUR.sunnyGold,
} as const;

/** Granny's hands when they are hit, and when she is knocked out. */
export const KNOCK = {
  /** Shoved down this far, tipped this much and squashed this share at a plain hit. */
  downPx: 44,
  tiltRad: 0.13,
  squash: 0.09,
  /** The wobble's period, how fast it dies and when it is over, ms. */
  periodMs: 150,
  tauMs: 130,
  ms: 560,
  /** A knocked-out Granny's hands sink this share of the rig's height until she is back. */
  slump: 0.4,
  slumpEase: 0.12,
  /** Where the hands are: this share of the rig's visible height up from the bottom edge. */
  handsShare: 0.42,
} as const;

/** The lost heart in the row, and the big one that breaks where the hit landed. */
export const BREAK = {
  /** The halves fly apart, fall and spin, and are gone in this long. */
  apartSpeed: 150,
  upSpeed: 300,
  gravity: 1300,
  spin: 6,
  lifeMs: 700,
  /** The big broken heart at the hands is this many times a row heart, and starts at least this far above the bottom edge, px. */
  bigScale: 2.6,
  bigLiftPx: 150,
  /** Crumbs of the heart. */
  crumbs: 6,
  /** The row shudders: px, Hz, ms. */
  rowShakePx: 5,
  rowShakeHz: 26,
  rowShakeMs: 280,
  /** Each heart still held bounces in turn: the first after this long, the next this much later, ms. */
  bounceFirstMs: 110,
  bounceGapMs: 80,
} as const;

/** A heart won back: a warm glow, never red. */
export const HEAL = {
  edgeAlpha: 0.24,
  edgeMs: 520,
  colour: COLOUR.mintGreen,
  gold: COLOUR.sunnyGold,
  /** The glow on the hands and on the mended heart, ms, the hands' glow width, px, and the sparkles round the heart. */
  glowMs: 480,
  glowAlpha: 0.6,
  handsGlowPx: 380,
  handsGlowDepth: 42,
  sparkles: 10,
} as const;

/** The knock-out: a freeze, slow motion and the dark closing in. */
export const KO_BEAT = {
  /** The dark at the edges: how dark, how fast it closes, how fast it lifts, ms. */
  tunnelAlpha: 0.55,
  tunnelInMs: 520,
  tunnelOutMs: 260,
  tunnelDepth: 66,
  /** The world runs slow for at least this long after the freeze, ms. */
  slowMs: 600,
} as const;

/** The sounds, all synthesised (no download). Loudness is against the master's 1. */
export const SOUND = {
  /** The thump: a sine that falls from `fromHz` to `toHz`, with a short thud of filtered noise. */
  thumpFromHz: 140,
  thumpToHz: 36,
  thumpS: 0.26,
  thumpGain: 0.6,
  thudHz: 520,
  thudS: 0.07,
  thudGain: 0.32,
  /** The band dips in `duckInMs` and comes back in `duckOutMs`. */
  duckInMs: 30,
  duckOutMs: 380,
  /** The knock-out's falling tone. */
  koFromHz: 260,
  koToHz: 42,
  koS: 0.7,
  koGain: 0.34,
  /** The heartbeat's two notes, Hz, each this long. */
  lubHz: 58,
  dubHz: 49,
  beatS: 0.13,
  /** The mended heart's two rising notes (G5, D6). */
  healHz: [784, 1175] as readonly number[],
  healGapS: 0.09,
  healS: 0.32,
  healGain: 0.13,
} as const;
