/**
 * The coin totals a gig's three stars take (docs/REWARD_LOOP.md): fractions of
 * "par", scaled by the gun a first pass is expected to hold, by the venue and
 * the place on its ladder, and eased when the phone is held upright. Pure; the
 * gig ladder itself is in gigs.data.ts.
 */

import { view } from '../../utils/view';
import { GUN_LADDER } from '../gun/gun.data';
import { FIRST_PASS_GUNS, type GigDef } from './gigs.data';
import { WORLD_DEFS } from './world.data';

/**
 * Coin targets for one, two and three stars (docs/REWARD_LOOP.md). They are
 * fractions of "par": the whole band at full speed for the whole gig with no
 * groove and no gun. One star is 0.8 of par, three stars 6 times it (raised
 * from 0.5 / 1.8 / 3.2 after a play-test took three stars on every gig
 * without trying), so three cannot be reached without building the groove
 * high and keeping it.
 */
const PAY_TICKS_PER_SECOND = 2;
const FULL_SPEED_PAY = 4;
const STAR_TARGET_FRACTIONS = [0.8, 3.0, 6.0] as const;
/**
 * Par is then multiplied by the coin boost of the gun the venue's first pass
 * is expected to hold at that gig (`FIRST_PASS_GUNS`), because that gun is
 * what pays the coins, and by two small factors that say how hard the venue
 * and the place on its ladder make it to reach par.
 *
 * Tuned 2026-11-27 against the dev bot (src/dev/botSim.ts: a child, a keen
 * and an expert player, visitors on, the Big Finish bow bonus included, 16
 * runs a case) holding the expected gun at level 1. A child passes (one
 * star) in nine runs in ten at the start of each venue and three in four
 * elsewhere, and averages about two stars; a keen player averages about two
 * and a quarter, three-stars the first two gigs of a venue about half the
 * time or better and a third or fewer of the last three; an expert
 * three-stars the last gig in at most seven runs in ten; and a keen player
 * two guns further up the ladder three-stars most gigs.
 *
 * Venue by venue: Garden and Disco a little under the coin boost (the
 * pistol, and the mirror-ball finale's extra spinner), the rest a little over.
 * The Pirate Ship (2026-11-27, the sixth) sits further over, at 1.13, with
 * the first star eased to 0.85: its small bands saturate, so a keen player
 * three-stars its first two gigs most of the time (and only on a cliff edge:
 * at 1.2 they stop doing so at all), while its last three stay at two.
 */
const STAR_TARGET_VENUE_GAIN = [0.95, 1.05, 1.05, 1.05, 0.95, 1.13, 1.13, 1.13] as const;
/** The worlds after the Castle keep its gain (and its eased first star, below). */
const LATER_VENUE_GAIN = 1.13;
/**
 * By gig on the ladder. A trio is saturated by any gun, so the early gigs
 * ask for close to full boost (1.2 x par x boost); bigger bands are harder
 * to keep at full speed, so the later gigs ask for less per gun. The second
 * gig dips because it is as long as the first (20 s) with a musician more.
 */
const STAR_TARGET_GIG_SCALE = [1.2, 1.05, 1.2, 1.2, 1.1, 1.1, 1.05, 1.0] as const;
/**
 * Only the first star, by venue. The Garden's starter pistol leaves a slow
 * child with a bad run a fifth of a normal one, so its first star sits at
 * 0.55 of the share above (0.7 until 2026-12-07, when a child-speed bot on the
 * pistol still failed the second, third and fourth gigs one run in eight to one in
 * four: nobody should meet "Almost!" in their first two minutes); elsewhere it
 * follows the other two.
 */
const FIRST_STAR_EASE = [0.55, 0.35, 0.35, 0.4, 0.45, 0.5, 0.55, 0.6] as const;
const LATER_FIRST_STAR_EASE = 0.65;
/**
 * The first star, which passes a gig, is now easy well beyond the Garden (2026-12-07, Poki's sixth
 * playtest): with new worlds opening sooner, real players met the Workshop's full targets about a
 * minute and a half in, and the best desktop player of the batch failed a gig there with 1,727
 * coins and left on "Almost!". Failing ends sessions. The Workshop and the Kitchen also ask a
 * smaller share for every star, so a second and third star stay in reach of someone a minute or
 * two into the game. Second and third stars elsewhere are unchanged.
 */
const EARLY_VENUE_SCALE: Readonly<Record<string, number>> = { workshop: 0.6, kitchen: 0.8 };
/**
 * The Garden's first four gigs, all three stars (2026-12-07, Poki's first ten playtest recordings).
 * Real first-time players earned 125 to 650 coins on the first gig, a fifth to a half of what the
 * balance bot's child does; two failed it outright and nobody took a second star. These shares
 * put the first gig at about 80 / 570 / 1,150 coins sideways, so the weakest of them passes, a
 * typical one takes two stars and a good one three, and ease back to the full target by gig five.
 */
const NEWCOMER_SCALE = [0.35, 0.45, 0.6, 0.8] as const;
const NEWCOMER_VENUE = 'garden';
const STAR_TARGET_ROUND_TO = 10;
/**
 * Held upright, the wall is taller and further from Granny, and the balance bot earns about a
 * quarter fewer coins on the same gig (Garden, 2026-11-30: a keen player 0.76 of the sideways
 * coins, a child 0.70). The owner asked for the stars to match, so upright every target is this
 * share of the sideways one.
 */
export const UPRIGHT_TARGET_SCALE = 0.75;

/** The coin boost of the gun a first pass holds at this gig (1 if the venue or gun is unknown). */
function firstPassBoost(venueId: string, index: number): number {
  const gunId = (FIRST_PASS_GUNS[venueId] ?? FIRST_PASS_GUNS.garden)?.[index];
  return GUN_LADDER.find((gun) => gun.id === gunId)?.coinBoost ?? 1;
}

/** The coin totals for one, two and three stars at `gig`, for the way the screen is held (`upright` defaults to now). */
/**
 * `heldBoost` is the coin boost of the blaster in the player's hands. The targets are set for
 * the blaster a first pass is expected to hold, and a player who has not bought it (a small
 * child presses the big green button and never opens the Blasters screen) used to hit a wall:
 * with the starter pistol a child-speed bot passed the Garden's fourth gig one run in eight.
 * So the FIRST star, the one that passes the gig, follows the blaster actually held when that
 * is weaker than the expected one; the second and third still take the expected blaster. A
 * weaker blaster then means one star, not a failed gig, and the stars that open worlds are the
 * reason to buy the next one.
 */
export function starTargets(
  gig: GigDef,
  upright: boolean = view.portrait,
  heldBoost?: number,
): readonly [number, number, number] {
  const venueTier = Math.max(
    0,
    WORLD_DEFS.findIndex((world) => world.id === gig.venueId),
  );
  const expectedBoost = firstPassBoost(gig.venueId, gig.index);
  const held = heldBoost === undefined ? 1 : Math.min(1, heldBoost / expectedBoost);
  const par =
    gig.band *
    FULL_SPEED_PAY *
    gig.seconds *
    PAY_TICKS_PER_SECOND *
    expectedBoost *
    (STAR_TARGET_VENUE_GAIN[venueTier] ?? LATER_VENUE_GAIN) *
    (STAR_TARGET_GIG_SCALE[gig.index] ?? 1) *
    (gig.venueId === NEWCOMER_VENUE ? (NEWCOMER_SCALE[gig.index] ?? 1) : 1) *
    (EARLY_VENUE_SCALE[gig.venueId] ?? 1) *
    (upright ? UPRIGHT_TARGET_SCALE : 1);
  const target = (fraction: number, ease = 1): number =>
    Math.max(
      STAR_TARGET_ROUND_TO,
      Math.round((par * fraction * ease) / STAR_TARGET_ROUND_TO) * STAR_TARGET_ROUND_TO,
    );
  return [
    target(STAR_TARGET_FRACTIONS[0], (FIRST_STAR_EASE[venueTier] ?? LATER_FIRST_STAR_EASE) * held),
    target(STAR_TARGET_FRACTIONS[1]),
    target(STAR_TARGET_FRACTIONS[2]),
  ];
}
