/**
 * The five waves of a round as five little challenges. A theme is one or two kinds of creature in
 * one pacing shape (a flock, a burst, two lanes, a trickle); the creature's own picture is the
 * wave's icon, so a child reads the wave from the pictures and never from a word.
 */

import { BOSS_EARNED_ON, EARNED } from '../earned/earned.data';

export type ShapeId = 'trickle' | 'burst' | 'twoLane' | 'lineUp';

export interface WaveTheme {
  readonly id: string;
  /** A word or two, for the debug read-out and the funnel (never drawn at a child). */
  readonly label: string;
  /** The def whose picture is the wave's icon. */
  readonly icon: string;
  /** What is thrown: one or two dominant kinds, drawn by their weights. */
  readonly pool: readonly string[];
  /** Thrown first, once (the big one). */
  readonly lead?: string;
  /** The wave's featured set piece (a def id), shown in the middle of its row of pictures; it enters mid-wave by itself. */
  readonly star?: string;
  readonly shape: ShapeId;
  /** Scales the wave's count (a few tough ones against a flock). */
  readonly quotaScale: number;
  /** Scales hit points and speed on top of the wave's own. */
  readonly hpScale: number;
  readonly speedScale: number;
  /** The colour of the wave's number banner. */
  readonly colour: string;
}

export const WAVE_THEMES: readonly WaveTheme[] = [
  {
    id: 'stampede',
    label: 'Bunny stampede',
    icon: 'dust_bunny',
    pool: ['dust_bunny'],
    shape: 'lineUp',
    quotaScale: 1,
    hpScale: 1,
    speedScale: 1,
    colour: '#FF6BA8',
  },
  {
    id: 'bouncy',
    label: 'Bouncy bunch',
    icon: 'ball_of_wool',
    pool: ['ball_of_wool', 'sock_puppet'],
    shape: 'trickle',
    quotaScale: 1,
    hpScale: 1,
    speedScale: 1,
    colour: '#7FD9A8',
  },
  {
    id: 'flyers',
    label: 'Flyers',
    icon: 'balloons',
    pool: ['balloons', 'balloon_dog', 'moth_squad', 'seagull'],
    shape: 'twoLane',
    quotaScale: 1,
    hpScale: 1,
    speedScale: 1,
    colour: '#4DB3E5',
  },
  {
    id: 'treats',
    label: 'Treat rain',
    icon: 'cupcake',
    pool: ['cupcake', 'piggy_bank', 'trophy', 'crown'],
    shape: 'burst',
    quotaScale: 1.1,
    hpScale: 1,
    speedScale: 0.9,
    colour: '#FFC93C',
  },
  {
    id: 'thieves',
    label: 'Thieves',
    icon: 'penny_pincher',
    pool: ['penny_pincher', 'cat', 'magpie_bandit', 'bandit_teddy'],
    shape: 'trickle',
    quotaScale: 0.9,
    hpScale: 1,
    speedScale: 1,
    colour: '#FF8A3D',
  },
  {
    id: 'knights',
    label: 'Knights',
    icon: 'sponge_knight',
    pool: ['sponge_knight', 'gnome'],
    shape: 'burst',
    quotaScale: 0.75,
    hpScale: 1,
    speedScale: 0.9,
    colour: '#F5F2E8',
  },
  {
    id: 'bigone',
    label: 'The big one',
    icon: 'bloomers',
    pool: ['dust_bunny', 'plug_imp', 'mime_pigeon'],
    lead: 'bloomers',
    shape: 'trickle',
    quotaScale: 1,
    hpScale: 0.25,
    speedScale: 1,
    colour: '#FF6BA8',
  },
];

const BY_ID = new Map(WAVE_THEMES.map((t) => [t.id, t] as const));

/** The theme called `id`; throws on a typo so a bad table fails at once. */
export function waveTheme(id: string): WaveTheme {
  const t = BY_ID.get(id);
  if (!t) throw new Error(`Unknown wave theme: ${id}`);
  return t;
}

/**
 * Which themes may stand in each of the five slots of a round. Slot 1 is gentle, slot 5 the biggest;
 * a place picks among a slot's candidates by its own seed, so two worlds do not play the same five.
 */
export const WAVE_SLOTS: readonly (readonly string[])[] = [
  ['stampede', 'bouncy'],
  ['flyers', 'treats', 'bouncy'],
  ['thieves', 'flyers', 'stampede'],
  ['knights', 'thieves', 'flyers'],
  ['bigone', 'knights', 'stampede'],
];

/** Targets a wave throws, by its place in the round (before the theme's scale), and the extra a lap adds. */
export const WAVE_QUOTA: readonly number[] = [8, 10, 12, 14, 20];
export const QUOTA_PER_ROUND = 2;
/** The first wave of the first lap is gentler: this much slower. */
export const GENTLE_SPEED = 0.85;

/** Beats between waves, ms. */
export const WAVE_BEATS = {
  /** Nothing is thrown while the wave's number and creatures show (the run's first wave throws at once). */
  introHoldMs: 1000,
  clearMs: 1500,
  breatherMs: 800,
  teaseMs: 900,
  /** A wave ends by the clock after this long even if things are left. */
  timeoutMs: 22000,
  /** Targets must have been gone this long after the last throw before a wave counts as clear. */
  settleMs: 450,
} as const;

/** The longest the wall may stand empty during a wave (an empty wall is pulled forward to this), ms. */
export const MAX_EMPTY_MS = 350;

/** The padlock a wave's clear lights: lock 0 after wave 2, lock 1 after wave 4 (the last is the boss's). */
export const LOCK_AFTER_WAVE: readonly number[] = [2, 4];

/** Stars and coins of a clear. */
export const CLEAR_PAY = {
  baseGold: 60,
  perWave: 0.5,
  oneStar: 1,
  twoStars: 1.3,
  threeStars: 2,
  /** Share of the wave hit for two stars; three needs every one hit with none gone. */
  twoStarShare: 0.7,
} as const;

/**
 * The boss comes as the culmination. There is no calm any more (docs/PFT_PASS_PLAN_2026-12-24.md bet C:
 * 27% of players left in the wait): after the last wave's clear he lands straight over whatever is left.
 */
export const BOSS_APPROACH = {
  /** The wall must have stood empty this long, ms (0: he does not wait for it). */
  calmMs: BOSS_EARNED_ON ? EARNED.beatMs : 0,
  /** The boss comes anyway after this long, ms, whatever is left on the wall. */
  maxMs: 2500,
  /** How long the shadow takes to loom to its full size and the heat to rise, ms. */
  loomMs: 900,
  /** Over the round's last wave (where the pace says so) the shadow hangs faint: its opacity, and how long it takes to fade in, ms. */
  foreAlpha: 0.22,
  foreMs: 2500,
  /** How hot the screen's edges glow (0 to 1) and how long the glow holds while the boss comes down, ms. The stage is never dimmed. */
  heat: 0.9,
  heatHoldMs: 1700,
  /** The boss's shadow looms: its height in px, how far up from the middle, and the rumble. */
  shadowPx: 240,
  shadowUpPx: 90,
  shadowAlpha: 0.75,
  rumbleMs: 900,
  rumble: 0.004,
} as const;
