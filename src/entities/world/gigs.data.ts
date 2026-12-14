/**
 * The gig ladder — docs/ENGAGEMENT_DESIGN.md §3. Each venue (world) is eight
 * gigs: the first is a small band on big spinners, each one after adds
 * musicians, and the eighth is the whole wall, the Grand Concert.
 *
 * Band sizes are authored per venue, and the band *is* the difficulty: more
 * musicians means more to keep going at once. Each spinner's wind-down is
 * therefore slowed as the band grows — otherwise a twelve-piece is not hard
 * but impossible — and nudged up a notch per venue, by which point the
 * player is expected to have bought a better gun. One place to tune; the
 * numbers were set against a bot that plays like a child (see gun.data.ts).
 */

import { GUN_LADDER } from '../gun/gun.data';
import { FRENZY_THRESHOLDS } from '../spinner/spinner.data';
import { DECK_ROLL_FROM_GIG } from './deckRoll';
import {
  FIRST_LATER_GUN,
  GIGS_ON_EACH_EXPECTED_GUN,
  LATER_WORLD_LADDER,
  LATER_WORLDS,
} from './laterWorlds.data';
import { WORLD_DEFS } from './world.data';
import type { WorldDef } from './world.types';

export const GIGS_PER_VENUE = 8;

export interface GigDef {
  readonly venueId: string;
  /** 0-based position on the venue's ladder. */
  readonly index: number;
  /** How many spinners are on the wall, the venue's feature spinner included. */
  readonly band: number;
  readonly seconds: number;
  /** Multiplier on every spinner's wind-down rate. */
  readonly decayScale: number;
  /** How long a topped-up spinner holds before it starts winding down. */
  readonly holdMs: number;
  /** How many spinners drift side to side. */
  readonly moving: number;
  /** How far a moving instrument slides each way, px (absent: the usual). */
  readonly movingRange?: number;
  /** How much smaller the far row is than the near one, 0 to 1 (absent: all rows alike). The Show's depth. */
  readonly depth?: number;
  /** Whether the deck rolls and the whole wall sways together (Pirate Ship, from its fourth gig). */
  readonly roll: boolean;
  /** Whether the venue's painted centrepiece (Disco's mirror ball) is in play. */
  readonly feature: boolean;
  /** How much faster than usual water speeds an instrument up (1 everywhere but the game's opening gig). */
  readonly fill: number;
}

/** Spinners on the wall for each gig, by venue. The last is always the venue's full grid. */
const BAND_LADDER: Readonly<Record<string, readonly number[]>> = {
  // The first two gigs were a trio and a quartet until 2026-12-07: three discs on a big fence looked
  // empty, and with tap-to-blast there is more to do with one more to tap.
  garden: [4, 5, 6, 7, 8, 9, 10, 12],
  workshop: [4, 5, 6, 8, 9, 10, 12, 15],
  kitchen: [4, 6, 8, 9, 10, 12, 14, 16],
  funfair: [4, 6, 8, 9, 10, 12, 14, 16],
  disco: [5, 6, 8, 10, 12, 15, 18, 20],
  ship: [5, 6, 8, 10, 12, 14, 16, 18],
  jungle: [5, 6, 8, 10, 12, 14, 16, 18],
  castle: [5, 6, 8, 10, 12, 14, 16, 18],
  // The Grand Finale (finale.data.ts): all twenty-five bandleaders on one stage.
  finale: [4, 7, 10, 13, 16, 19, 22, 25],
  ...Object.fromEntries(LATER_WORLDS.map((row) => [row.id, LATER_WORLD_LADDER])),
};

/** Round length by gig: the first gigs are quick wins, the rest run the full thirty seconds. */
const SECONDS_BY_GIG = [20, 20, 25, 25, 30, 30, 30, 30] as const;

/**
 * Wind-down runs at full rate for bands up to this size, then slows faster
 * than in proportion. Holding a band is not just more spinners to top up:
 * every extra one is also more travel between them, during which all the
 * others are winding down.
 *
 * Set against a commit-then-move bot on the starter gun. The knee is low
 * (four) because the mid-sized bands were the wall: with full-rate wind-down
 * up to six, an eight-piece was harder than a fifteen-piece. From four, a
 * child-speed bot three-stars the small bands, gets two or three on the
 * middle ones, and passes the Grand Concert with one or two; a sharp one
 * three-stars the Grand Concert near the end.
 */
const FULL_DECAY_BAND = 4;
const DECAY_FALLOFF = 1.6;
/**
 * Later venues do not wind down any faster. They are already harder in ways
 * Garden is not — whirligigs that deflect water, visitors that block it,
 * drifting targets — and stacking a faster wind-down on top left the
 * Workshop's middle gigs at one star for every bot, with any gun.
 */
const DECAY_GAIN_PER_VENUE = 0;
/**
 * How long a topped-up spinner holds before winding down at all, and how
 * fast it then goes, as a multiple of each spinner's own rate.
 *
 * Tightened 2026-11-26 (David: "when you get the instrument started it then
 * just is going... maybe you need to be in a bit more of a rush to go back
 * and re-spin it. Should the spinners lose momentum a little bit more?").
 * The hold was 2.5 s and the rate 1x, which left a trio playing untouched
 * for five seconds and a twelve-piece for twelve. Affordable now because
 * aiming is quicker: the water always finds an instrument and flies faster.
 */
/**
 * The very first gig of the game (the Garden's first), 2026-12-07 after Poki's second playtest:
 * three players in eleven left before it ended, and about half never saw a Splash Frenzy in it.
 * It is 15 seconds, not 20, so the first stars and the first new blaster arrive sooner, and its
 * three instruments hold full speed for 3 seconds and wind down at half the rate, so pointing at
 * each of them once is enough to set off a Frenzy.
 */
const OPENING_GIG = { seconds: 15, holdMs: 3000, decay: 0.5, fill: 2.5 } as const;
/**
 * The three gigs after it step down to the normal feel, not fall to it (2026-12-07, Poki's seventh
 * playtest, read from each recording's event log: four of the first eight players left 5 to 12
 * seconds into the SECOND gig, and nearly everyone who got through it stayed for minutes). The
 * first gig's instruments filled 2.5 times as fast, held for 3 seconds and wound down at half
 * speed; the second's did none of that, so the game suddenly felt heavy. Poki's guide: "Start
 * easy, ramp gradually, and avoid sudden walls." Index 0 is the opening gig itself.
 */
const GARDEN_RAMP: readonly {
  readonly holdMs: number;
  readonly decay: number;
  readonly fill: number;
}[] = [
  OPENING_GIG,
  { holdMs: 2600, decay: 0.6, fill: 2.1 },
  { holdMs: 2200, decay: 0.7, fill: 1.7 },
  { holdMs: 1800, decay: 0.85, fill: 1.35 },
];
const HOLD_MS = 1200;
const DECAY_RATE = 1.6;
/** Bigger bands get a little longer: there is further to travel before coming back round. */
const HOLD_MS_PER_EXTRA_MUSICIAN = 120;
const HOLD_MS_MAX = 2400;

/** Drifting spinners arrive one at a time through a venue's later gigs, up to this many. */
const MAX_MOVING = 3;

function ladderFor(venueId: string): readonly number[] {
  return BAND_LADDER[venueId] ?? BAND_LADDER.garden ?? [];
}

/** The gig at `index` (clamped to the ladder) in `world`. */
export function gigFor(world: WorldDef, index: number): GigDef {
  const gig = Math.min(GIGS_PER_VENUE - 1, Math.max(0, Math.floor(index)));
  const venueTier = Math.max(0, WORLD_DEFS.indexOf(world));
  const isFinal = gig === GIGS_PER_VENUE - 1;
  const feature = isFinal && world.featureSpinner !== undefined;
  const grid = ladderFor(world.id)[gig] ?? world.grid.cols * world.grid.rows;
  const opening = venueTier === 0 && gig === 0;
  const ramp = venueTier === 0 ? GARDEN_RAMP[gig] : undefined;

  return {
    venueId: world.id,
    index: gig,
    band: grid + (feature ? 1 : 0),
    seconds: opening ? OPENING_GIG.seconds : (SECONDS_BY_GIG[gig] ?? world.time),
    decayScale:
      DECAY_RATE *
      Math.min(1, Math.pow(FULL_DECAY_BAND / grid, DECAY_FALLOFF)) *
      (1 + DECAY_GAIN_PER_VENUE * venueTier) *
      (ramp?.decay ?? 1),
    holdMs: ramp
      ? ramp.holdMs
      : Math.min(
          HOLD_MS_MAX,
          HOLD_MS + HOLD_MS_PER_EXTRA_MUSICIAN * Math.max(0, grid - FULL_DECAY_BAND),
        ),
    moving: world.movingTargets ? Math.min(MAX_MOVING, Math.floor(gig / 2)) : 0,
    roll: world.deckRolls === true && gig >= DECK_ROLL_FROM_GIG,
    feature,
    fill: ramp?.fill ?? 1,
  };
}

/** Musicians who join at this gig — its band minus the previous gig's. All of them at the first gig. */
export function newMusicianCount(world: WorldDef, index: number): number {
  const here = gigFor(world, index).band;
  return index <= 0 ? here : here - gigFor(world, index - 1).band;
}

/**
 * How many of a band must be at full speed at once for one, two and three
 * stars. The same thresholds `FrenzyMeter` fires on, expressed as a head
 * count so the HUD and the goal card can say "4 playing" instead of "80%".
 * Small bands skip a star: a trio needs two for the first and all three for
 * both the second and third.
 */
export function awakeNeededForStars(band: number): readonly [number, number, number] {
  const needed = (fraction: number): number => Math.max(1, Math.ceil(fraction * band - 1e-9));
  return [
    needed(FRENZY_THRESHOLDS.miniLow),
    needed(FRENZY_THRESHOLDS.miniHigh),
    needed(FRENZY_THRESHOLDS.full),
  ];
}

/** The eight expected guns of the later world at `world` (0 is the Beach): see `FIRST_LATER_GUN`. */
function laterWorldGuns(world: number): string[] {
  const from = GUN_LADDER.findIndex((gun) => gun.id === FIRST_LATER_GUN);
  const last = GUN_LADDER.length - 1;
  return GIGS_ON_EACH_EXPECTED_GUN.flatMap((gigs, step) => {
    const rung = Math.min(last, from + world * GIGS_ON_EACH_EXPECTED_GUN.length + step);
    return new Array<string>(gigs).fill((GUN_LADDER[rung] as { id: string }).id);
  });
}

/**
 * The gun a first pass through a venue is expected to be holding at each of
 * its eight gigs (level 1, no upgrades): the guns the owner expects a player
 * to have bought by then. The star targets are set against these, so buying
 * the next gun early makes a gig easier and arriving late makes it harder.
 */
export const FIRST_PASS_GUNS: Readonly<Record<string, readonly string[]>> = {
  garden: [
    'pistol',
    'pistol',
    'pistol',
    'shark_soaker',
    'shark_soaker',
    'bubble_blitz',
    'bubble_blitz',
    'squirter',
  ],
  workshop: [
    'squirter',
    'squirter',
    'squirter',
    'slime_slinger',
    'slime_slinger',
    'slime_slinger',
    'splashjr',
    'splashjr',
  ],
  kitchen: [
    'hydro_blaster',
    'hydro_blaster',
    'hydro_blaster',
    'hydro_blaster',
    'soaker3000',
    'soaker3000',
    'soaker3000',
    'soaker3000',
  ],
  funfair: [
    'blizzard_blaster',
    'blizzard_blaster',
    'blizzard_blaster',
    'blizzard_blaster',
    'thunder_soaker',
    'thunder_soaker',
    'thunder_soaker',
    'thunder_soaker',
  ],
  disco: [
    'inferno',
    'inferno',
    'inferno',
    'inferno',
    'rainbow_rocket',
    'rainbow_rocket',
    'rainbow_rocket',
    'rainbow_rocket',
  ],
  ship: [
    'turbo_tornado',
    'turbo_tornado',
    'turbo_tornado',
    'turbo_tornado',
    'dragon_drencher',
    'dragon_drencher',
    'dragon_drencher',
    'dragon_drencher',
  ],
  jungle: [
    'neptunes_trident',
    'neptunes_trident',
    'neptunes_trident',
    'neptunes_trident',
    'galaxy_blaster',
    'galaxy_blaster',
    'galaxy_blaster',
    'galaxy_blaster',
  ],
  castle: [
    'mega_cannon',
    'mega_cannon',
    'mega_cannon',
    'mega_cannon',
    'volcano_blaster',
    'volcano_blaster',
    'volcano_blaster',
    'volcano_blaster',
  ],
  // A later world: three guns, each carrying on up the ladder from the world before.
  ...Object.fromEntries(LATER_WORLDS.map((row, world) => [row.id, laterWorldGuns(world)])),
};
