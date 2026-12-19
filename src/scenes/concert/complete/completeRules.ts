/**
 * What a place's completion shows (pure, unit-tested): which place number it is, whether it is a
 * milestone, how long the beat lasts, what the progress strip holds around the player's place,
 * where the beat's pieces stand on a sideways or an upright screen, and where on the road the
 * coins to scoop lie.
 */

import { MAP_PLACES } from '../../../entities/world/mapPlaces.data';
import { BEAT, LINGER, MEDAL_PALETTE, MILESTONES, PLACE_BONUS, ROAD, STRIP } from './complete.data';

/** How many places the journey has. */
export const PLACE_TOTAL = MAP_PLACES.length;

/** The place's number on the journey, 1 to 25 (0 when it is not on the map). */
export function placeNumber(placeId: string): number {
  return MAP_PLACES.findIndex((p) => p.id === placeId) + 1;
}

/** The id of place number `n` (1 based), or null. */
export function placeIdAt(n: number): string | null {
  return MAP_PLACES[n - 1]?.id ?? null;
}

/** True at places 5, 10, 15, 20 and 25. */
export function isMilestone(n: number): boolean {
  return MILESTONES.includes(n);
}

/** The words of the progress badge: "2 / 25". */
export function badgeText(n: number): string {
  return `${n} / ${PLACE_TOTAL}`;
}

/** How long the beat on place `n` lasts, ms: long for the first, short for later ones, longer at a milestone. */
export function lingerMs(n: number): number {
  const base = n <= 1 ? LINGER.first : n <= LINGER.earlyUntil ? LINGER.early : LINGER.later;
  return base + (isMilestone(n) ? LINGER.milestoneExtra : 0);
}

/** What place `n`'s beat throws. */
export interface BeatPlan {
  readonly kind: 'first' | 'normal' | 'milestone';
  readonly bursts: number;
  readonly pieces: number;
  readonly medalScale: number;
  readonly ringReach: number;
  /** The last place: the whole journey is done. */
  readonly final: boolean;
}

/** The beat for place `n`; `lowPower` throws fewer pieces. */
export function beatPlan(n: number, lowPower = false): BeatPlan {
  const kind = isMilestone(n) ? 'milestone' : n <= 1 ? 'first' : 'normal';
  const s = BEAT[kind];
  const pieces = lowPower ? Math.max(3, Math.round(s.pieces * BEAT.lowPowerShare)) : s.pieces;
  return {
    kind,
    bursts: s.bursts,
    pieces,
    medalScale: s.medal,
    ringReach: s.ringReach,
    final: n >= PLACE_TOTAL,
  };
}

/** What one slot of the progress strip shows. */
export interface StripSlot {
  readonly number: number;
  readonly placeId: string;
  /** done: a medal; now: the place just completed; next: the place the bus is going to; sketch: a place further on. */
  readonly state: 'done' | 'now' | 'next' | 'sketch';
  /** 1 for places behind, fading toward the far horizon. */
  readonly alpha: number;
  /** A milestone place (5, 10, 15, 20, 25): its slot keeps a gold ring. */
  readonly milestone: boolean;
}

/** The slots the strip shows with place `n` just completed (a window that slides along the journey, never past either end). */
export function stripSlots(n: number, count: number = STRIP.slots): readonly StripSlot[] {
  const behind = Math.floor(count / 2) - 1;
  const first = Math.max(1, Math.min(n - behind, PLACE_TOTAL - count + 1));
  const out: StripSlot[] = [];
  for (let k = 0; k < count; k++) {
    const number = first + k;
    const placeId = placeIdAt(number);
    if (!placeId) break;
    const ahead = number - (n + 1);
    out.push({
      number,
      placeId,
      state: number < n ? 'done' : number === n ? 'now' : number === n + 1 ? 'next' : 'sketch',
      alpha: ahead <= 0 ? 1 : Math.max(STRIP.minFade, 1 - ahead * STRIP.fadeStep),
      milestone: isMilestone(number),
    });
  }
  return out;
}

/** True when more places lie beyond the strip's last slot (it ends in dots that say so). */
export function stripHasMore(n: number, count: number = STRIP.slots): boolean {
  const slots = stripSlots(n, count);
  const last = slots[slots.length - 1];
  return last !== undefined && last.number < PLACE_TOTAL;
}

/** The medal colour name for place `n`, cycling the hero colours. */
export function medalColourName(n: number): (typeof MEDAL_PALETTE)[number] {
  const i = (((n - 1) % MEDAL_PALETTE.length) + MEDAL_PALETTE.length) % MEDAL_PALETTE.length;
  return MEDAL_PALETTE[i] ?? 'sunnyGold';
}

/** Where the beat's pieces stand (all positions are logical px; `y` of a row is its middle). */
export interface BeatLayout {
  readonly medal: { x: number; y: number };
  readonly banner: { x: number; y: number; maxWidth: number };
  readonly badge: { x: number; y: number };
  readonly stars: { x: number; y: number };
  readonly chip: { x: number; y: number };
}

/** The screen the beat is laid out on. */
export interface BeatScreen {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly portrait: boolean;
}

/** Sideways the medal, banner and badge make one row across the top and the stars and tally a second; upright they stack. */
export function beatLayout(s: BeatScreen): BeatLayout {
  const cx = (s.left + s.right) / 2;
  const width = s.right - s.left;
  if (s.portrait) {
    const y = s.top + 190;
    return {
      medal: { x: cx, y },
      banner: { x: cx, y: y + 130, maxWidth: width * 0.92 },
      badge: { x: cx, y: y + 215 },
      stars: { x: cx, y: y + 295 },
      chip: { x: cx, y: y + 370 },
    };
  }
  const y = s.top + 96;
  return {
    medal: { x: cx - width * 0.36, y },
    banner: { x: cx - width * 0.02, y, maxWidth: width * 0.56 },
    badge: { x: cx + width * 0.36, y },
    stars: { x: cx - width * 0.12, y: y + 100 },
    chip: { x: cx + width * 0.14, y: y + 100 },
  };
}

/** The route progress (0 to 1) at which each coin on the road lies; none close to the chest's stop. */
export function scoopProgress(stopAt: number | null): readonly number[] {
  const out: number[] = [];
  for (let i = 0; i < ROAD.scoops; i++) {
    const p = ROAD.scoopFrom + ((ROAD.scoopTo - ROAD.scoopFrom) * i) / (ROAD.scoops - 1);
    if (stopAt === null || Math.abs(p - stopAt) > ROAD.chestClear) out.push(p);
  }
  return out;
}

/** The strip's slot width on a screen `width` px wide: the slots, the dots after them and the plate's padding all fit inside the side margins. */
export function slotWidth(width: number, count: number = STRIP.slots): number {
  const room = width - STRIP.sideMargin * 2 - STRIP.platePad * 2;
  return Math.min(STRIP.maxSlot, room / (count + STRIP.dotsSlots));
}

/** How many animals the strip shows on a screen `width` px wide: the most (11, 9, 7, then 5) that each stay at least `STRIP.minSlot` wide. */
export function slotCountFor(width: number): number {
  for (const count of STRIP.counts) {
    if (slotWidth(width, count) >= STRIP.minSlot) return count;
  }
  return STRIP.counts[STRIP.counts.length - 1] ?? STRIP.slots;
}

/** How a strip slot is drawn: a rescued animal, an empty ring (waiting for its animal), or a small dim dot. */
export type SlotLook = 'animal' | 'ring' | 'dot';

/** What a slot shows: places behind and the one just completed hold their animal; the next place is an empty pulsing ring; later ones are dots (never a silhouette or a shape). */
export function slotLook(slot: StripSlot): SlotLook {
  if (slot.state === 'done' || slot.state === 'now') return 'animal';
  return slot.state === 'next' ? 'ring' : 'dot';
}

/** The places whose animal pictures the strip needs: those already rescued and the one just completed (a ring or dot needs none). */
export function animalsWanted(slots: readonly StripSlot[]): readonly string[] {
  return slots.filter((s) => slotLook(s) === 'animal').map((s) => s.placeId);
}

/** A repeatable pseudo-random number in [0, 1) from a seed (confetti looks the same each time and tests can rely on it). */
export function seeded(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/** The coins a freed place `n` pays as the beat starts. */
export function completionBonus(n: number): number {
  return PLACE_BONUS.base + PLACE_BONUS.perPlace * Math.max(1, n);
}

/** When each part of the beat happens, ms after it starts. */
export interface BeatSchedule {
  readonly bannerAt: number;
  readonly tallyAt: number;
  /** The last bonus coin has landed. */
  readonly tallyDoneAt: number;
  /** The medal leaves for its slot (the animal pops in just after). */
  readonly leaveAt: number;
  /** The tally fades. */
  readonly tallyFadeAt: number;
}

/** The beat's timetable for a beat `lingerMs` long: the bank is shown from the first frame, the bonus lands before the medal leaves, the animal pops in after the title. */
export function beatSchedule(lingerMs: number, flights: number = BEAT.coinFlights): BeatSchedule {
  const tallyDoneAt = BEAT.tallyAtMs + flights * BEAT.coinGapMs + BEAT.coinFlightMs;
  const leaveAt = Math.max(
    BEAT.bannerAtMs + BEAT.stampAfterBannerMs,
    lingerMs - BEAT.medalLeavesBeforeMs,
  );
  return {
    bannerAt: BEAT.bannerAtMs,
    tallyAt: BEAT.tallyAtMs,
    tallyDoneAt,
    leaveAt,
    tallyFadeAt: Math.max(leaveAt, tallyDoneAt + BEAT.tallyHoldMs),
  };
}
