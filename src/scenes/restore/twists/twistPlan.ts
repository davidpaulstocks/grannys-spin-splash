/**
 * What new thing each place holds and when it may arrive (pure, unit-tested; docs/FINAL_STRATEGY.md
 * 2.5 and 3.2): the Garden has only its creatures; the Kitchen opens with a small Dry-ling sitting
 * on its first musician and brings it back in verses two and three; from the Workshop Sir Blowdry
 * dozes on the cage and guards it once it opens. Every number is the contract's.
 */

import { VISITOR_ART_READY } from '../../../entities/visitor/visitorArt.data';
import { castFor } from '../../../entities/visitor/visitorSchedule';
import { VISITOR_DEFS } from '../../../entities/visitor/visitor.data';
import type { VisitorId } from '../../../entities/visitor/visitor.types';
import {
  BOSS_FROM_PLACE,
  BOSS_SOAK_CAP,
  BOSS_SOAK_S,
  BOSS_SOAK_STEP,
  CREATURE_FROM_STAGE,
  DRY_AFTER_BACK_MS,
  DRY_FROM_PLACE,
  DRY_QUIET_START_MS,
  DRY_VISITS_BY_STAGE,
} from '../restore.data';
import type { CastMember, Point, Rect } from '../restore.types';
import { BOSS, CREATURE } from './twists.data';

/** The verses (1-based) a place brings a creature in: from `CREATURE_FROM_STAGE` to the third. */
const LAST_VERSE = 3;
/** Creatures a place prefers first (the Garden's gnome is the plan's own example). */
const CREATURE_FIRST: Readonly<Record<string, VisitorId>> = { garden: 'gnome' };

export interface TwistPlan {
  /** Verses (1-based) that bring a creature in, after their opening. */
  readonly creatureVerses: readonly number[];
  /** A small Dry-ling is sitting on the first faded musician as the place opens. */
  readonly openingDry: boolean;
  /** Verses (0-based verse index) in which a Dry-ling comes back to dry a returned musician. */
  readonly dryVisitVerses: readonly number[];
  /** Sir Blowdry dozes on the cage. */
  readonly boss: boolean;
  /** Seconds of water that send him off (0 with no boss). */
  readonly bossSoakSeconds: number;
}

/** The plan of the place at `placeIndex` on the journey (0 is the Garden). */
export function twistPlan(placeIndex: number): TwistPlan {
  const dry = placeIndex >= DRY_FROM_PLACE;
  const boss = placeIndex >= BOSS_FROM_PLACE;
  const creatureVerses: number[] = [];
  for (let verse = CREATURE_FROM_STAGE; verse <= LAST_VERSE; verse++) creatureVerses.push(verse);
  const dryVisitVerses = dry
    ? DRY_VISITS_BY_STAGE.flatMap((visits, verse) => (visits > 0 ? [verse] : []))
    : [];
  const grown = BOSS_SOAK_S + BOSS_SOAK_STEP * Math.max(0, placeIndex - BOSS_FROM_PLACE);
  return {
    creatureVerses,
    openingDry: dry,
    dryVisitVerses,
    boss,
    bossSoakSeconds: boss ? Math.min(BOSS_SOAK_CAP, grown) : 0,
  };
}

/** How long after a verse's first return a visit is queued for: the contract's gap, but never inside the quiet start (`sinceOpenMs` since the place opened). */
export function visitDelayMs(sinceOpenMs: number): number {
  return Math.max(DRY_AFTER_BACK_MS, DRY_QUIET_START_MS - Math.max(0, sinceOpenMs));
}

/** The creature a place brings in as its `n`th (0-based): from its own cast, painted, not a treat; null when it has no more. */
export function creatureFor(worldId: string, n: number): VisitorId | null {
  const first = CREATURE_FIRST[worldId];
  const own = castFor(worldId).filter(
    (id) => VISITOR_ART_READY.includes(id) && VISITOR_DEFS[id].kind !== 'treat',
  );
  const ordered = first && own.includes(first) ? [first, ...own.filter((id) => id !== first)] : own;
  return ordered[n] ?? null;
}

/** What is on stage now, for the arrival guard. */
export interface LiveTwists {
  readonly dry: boolean;
  readonly boss: boolean;
}

/** Whether a Dry-ling, the boss or a creature may arrive now: none of them comes while a Dry-ling or the boss is out. */
export function arrivalOk(live: LiveTwists): boolean {
  return !live.dry && !live.boss;
}

/** The musician a returning Dry-ling lands on: the one that came back last if it is still back at full soak, else the lowest seat that is. */
export function visitTarget(members: readonly CastMember[], lastSeat: number): CastMember | null {
  const back = members.filter((m) => m.state === 'back' && m.soak >= 1);
  return back.find((m) => m.seat === lastSeat) ?? back[0] ?? null;
}

/** Where the creature `n` waits (faded, far) and where it hops to (front), on the right edge. */
export function creatureSpots(
  n: number,
  edge: { readonly right: number; readonly footY: number },
  width: number,
): { readonly back: Point; readonly front: Point } {
  const x = edge.right - CREATURE.edgePad - width / 2 - n * width * CREATURE.stepScale;
  const frontY = edge.footY - CREATURE.heightPx / 2;
  return { front: { x, y: frontY }, back: { x, y: frontY - CREATURE.backLift } };
}

/** Where Sir Blowdry perches: the middle of the cage's top edge. */
export function bossPerch(cage: Rect, heightPx: number): Point {
  return { x: cage.x + cage.width / 2, y: cage.y - heightPx * BOSS.perchShare };
}

/** Whether a landing is water on the awake boss: on his body (`bodyRadius` px about him) or on the cage's box grown by `pad`. */
export function onBoss(
  at: Point,
  boss: Point,
  bodyRadius: number,
  cage: Rect,
  pad: number,
): boolean {
  if (Math.hypot(at.x - boss.x, at.y - boss.y) <= bodyRadius) return true;
  return (
    at.x >= cage.x - pad &&
    at.x <= cage.x + cage.width + pad &&
    at.y >= cage.y - pad &&
    at.y <= cage.y + cage.height + pad
  );
}
