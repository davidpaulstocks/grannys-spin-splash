/**
 * The tour card's rules (pure, unit-tested): where the places of a hop lie on its picture, the road
 * the bus takes between them, which places are already in colour, and where the next villain waits.
 */

import { MAP_ART, MAP_PLACES } from '../../../entities/world/mapPlaces.data';
import { JOURNEY_WINDOWS, type JourneyWindow } from './journeyCrops.data';

export interface Pt {
  readonly x: number;
  readonly y: number;
}

/** A place on a card: its journey index and its point as shares of the picture (0,0 top-left; may lie outside 0 to 1). */
export interface CardPlace extends Pt {
  readonly index: number;
}

/** How much the road between two places bows, as a share of their distance. */
export const ROAD_BOW = 0.16;
/** The next villain hangs this far above the next place, as a share of the picture's height. */
export const VILLAIN_LIFT = 0.3;
/** A place this far outside the picture still counts as on it (its colour reaches in). */
const NEAR_EDGE = 0.12;

/** The number of hops (the last place has none). */
export const HOPS = JOURNEY_WINDOWS.length;

/** The window of hop `i` (from place `i` to `i + 1`), or null for the last place or an index off the journey. */
export function hopWindow(i: number): JourneyWindow | null {
  return JOURNEY_WINDOWS[i] ?? null;
}

/** Place `index`'s point on window `w`, as shares of the picture. */
export function cardPoint(index: number, w: JourneyWindow): CardPlace | null {
  const place = MAP_PLACES[index];
  if (!place) return null;
  return {
    index,
    x: (place.x * MAP_ART.width - w.x) / w.w,
    y: (place.y * MAP_ART.height - w.y) / w.h,
  };
}

/** Every place that lies on (or just off) hop `i`'s picture, in journey order. */
export function placesOnCard(i: number): CardPlace[] {
  const w = hopWindow(i);
  if (!w) return [];
  const out: CardPlace[] = [];
  for (let n = 0; n < MAP_PLACES.length; n++) {
    const p = cardPoint(n, w);
    if (p && p.x > -NEAR_EDGE && p.x < 1 + NEAR_EDGE && p.y > -NEAR_EDGE && p.y < 1 + NEAR_EDGE)
      out.push(p);
  }
  return out;
}

/** A point `k` of the way along the bowed road from `a` to `b` (shares of the picture; `aspect` is its width over its height). */
export function roadAt(a: Pt, b: Pt, k: number, aspect: number): Pt {
  const c = control(a, b, aspect);
  const u = 1 - k;
  return {
    x: u * u * a.x + 2 * u * k * c.x + k * k * b.x,
    y: u * u * a.y + 2 * u * k * c.y + k * k * b.y,
  };
}

/** The way the bus faces at `k` along the road, radians (0 is to the right), measured in the picture's own px. */
export function roadHeading(a: Pt, b: Pt, k: number, aspect: number): number {
  const c = control(a, b, aspect);
  const dx = 2 * (1 - k) * (c.x - a.x) + 2 * k * (b.x - c.x);
  const dy = 2 * (1 - k) * (c.y - a.y) + 2 * k * (b.y - c.y);
  return Math.atan2(dy, dx * aspect);
}

/** The road's bend: off the straight line, toward the picture's middle column, so the bus never leaves the card. */
function control(a: Pt, b: Pt, aspect: number): Pt {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const dx = (b.x - a.x) * aspect;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const side = mx < 0.5 ? 1 : -1;
  // A normal of the line, turned to point at the middle column.
  let nx = -dy / len;
  const ny = dx / len;
  const flip = Math.sign(nx || 1) === side ? 1 : -1;
  nx *= flip;
  return { x: mx + (nx * ROAD_BOW * len) / aspect, y: my + ny * flip * ROAD_BOW * len };
}

/** What is in colour on hop `i`'s card before the bus sets off. */
export interface CardColour {
  /** Places already freed (their colour is there from the first frame). */
  readonly lit: CardPlace[];
  /** Roads between two freed neighbours, both on the card. */
  readonly roads: { readonly a: CardPlace; readonly b: CardPlace }[];
  /** The place just freed (its colour floods in at the stamp) and the next one (still pencil). */
  readonly from: CardPlace | null;
  readonly to: CardPlace | null;
}

/** `freed` holds the journey indices in the album (the place being freed now may or may not be in it yet). */
export function cardColour(i: number, freed: ReadonlySet<number>): CardColour {
  const on = placesOnCard(i);
  const lit = on.filter((p) => p.index !== i && p.index !== i + 1 && freed.has(p.index));
  const roads: { a: CardPlace; b: CardPlace }[] = [];
  for (const a of on) {
    const b = on.find((p) => p.index === a.index + 1);
    if (!b || b.index > i) continue;
    if ((freed.has(a.index) || a.index === i) && (freed.has(b.index) || b.index === i))
      roads.push({ a, b });
  }
  return {
    lit,
    roads,
    from: on.find((p) => p.index === i) ?? null,
    to: on.find((p) => p.index === i + 1) ?? null,
  };
}

/** Where the next villain hangs: over the next place, kept inside the picture. */
export function villainSpot(to: Pt): Pt {
  return { x: Math.min(0.86, Math.max(0.14, to.x)), y: Math.max(0.2, to.y - VILLAIN_LIFT) };
}

/** The journey index of a place id, or -1. */
export function journeyIndex(placeId: string): number {
  return MAP_PLACES.findIndex((p) => p.id === placeId);
}

/** A picture: its texture key and its file. */
export interface Picture {
  readonly key: string;
  readonly path: string;
}

/** A hop's map pictures: in colour, and the pencil drawing of the same window (`tools/cut-journey.py`). */
export const journeyPicture = (hop: number): Picture => ({
  key: `win_journey_${hop}`,
  path: `sprites/map/journey_${hop}.webp`,
});
export const pencilPicture = (hop: number): Picture => ({
  key: `win_journey_${hop}_p`,
  path: `sprites/map/journey_${hop}_p.webp`,
});
