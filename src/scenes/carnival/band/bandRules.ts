/**
 * The Band's cards and the screen's layout (pure, unit-tested): who each singer is (name, instrument,
 * rarity, power), whether the save holds it freed and shiny, and where the grid and the big card go
 * for a view. The save's `carnivalFreed` (stars per place, best kept) is the collection: no new field.
 */

import { BANDLEADERS } from '../../../entities/bandleader/bandleader.data';
import { MAP_PLACES } from '../../../entities/world/mapPlaces.data';
import type { InstrumentIconId } from '../../../audio/orchestra/icons';
import {
  BAND_INSTRUMENT,
  BAND_LAYOUT,
  BAND_POWER,
  BAND_RARITY_FROM,
  type BandRarity,
} from './band.data';

/** Stars that make a freed singer shiny. */
export const SHINY_STARS = 3;

export interface BandCard {
  readonly placeId: string;
  /** Its place on the journey (0 the Garden). */
  readonly index: number;
  readonly name: string;
  readonly instrument: InstrumentIconId;
  readonly rarity: BandRarity;
  readonly freed: boolean;
  readonly shiny: boolean;
  readonly power: number;
}

/** What the cards need of a save. */
export interface BandSave {
  readonly carnivalFreed?: Readonly<Record<string, number>>;
}

/** The rarity of the singer at journey index `i`. */
export function rarityAt(i: number): BandRarity {
  let out: BandRarity = 'common';
  for (const [r, from] of BAND_RARITY_FROM) if (i >= from) out = r;
  return out;
}

/** Two significant figures, so a power reads as a round number. */
function tidy(n: number): number {
  if (n < 100) return Math.round(n);
  const p = 10 ** (Math.floor(Math.log10(n)) - 1);
  return Math.round(n / p) * p;
}

/** The power number of the singer at index `i` (for show; a shiny one is stronger). */
export function powerAt(i: number, shiny: boolean): number {
  const base = BAND_POWER.first * BAND_POWER.step ** i;
  return tidy(shiny ? base * BAND_POWER.shiny : base);
}

/** Every card, journey order. */
export function bandCards(save: BandSave): BandCard[] {
  return MAP_PLACES.map((p, index) => {
    const stars = save.carnivalFreed?.[p.id] ?? 0;
    const freed = stars > 0;
    const shiny = stars >= SHINY_STARS;
    return {
      placeId: p.id,
      index,
      name: BANDLEADERS.find((b) => b.worldId === p.id)?.name ?? '',
      instrument: BAND_INSTRUMENT[p.id] ?? 'drum_kit',
      rarity: rarityAt(index),
      freed,
      shiny,
      power: powerAt(index, shiny),
    };
  });
}

/** How many singers are freed. */
export function freedTotal(cards: readonly BandCard[]): number {
  return cards.filter((c) => c.freed).length;
}

export interface BandView {
  readonly width: number;
  readonly height: number;
  readonly left: number;
  readonly top: number;
  readonly portrait: boolean;
}

export interface BandLayout {
  readonly back: { readonly x: number; readonly y: number; readonly d: number };
  readonly count: { readonly x: number; readonly y: number };
  readonly grid: {
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
    readonly columns: number;
    readonly tileW: number;
    readonly tileH: number;
    readonly gap: number;
  };
  readonly big: { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
  readonly close: { readonly x: number; readonly y: number; readonly d: number };
}

/** Where everything goes for view `v`; `topClear` and `bottomClear` are the strips kept for the notch and the browser. */
export function bandLayout(v: BandView, topClear: number, bottomClear: number): BandLayout {
  const L = BAND_LAYOUT;
  const k = v.portrait ? 'portrait' : 'landscape';
  const top = v.top + topClear;
  const bottom = v.top + v.height - bottomClear;
  const cx = v.left + v.width / 2;
  const backD = L.backD[k];
  const headerH = L.headerH[k];
  const columns = L.columns[k];
  const gap = L.gap[k];
  const gridW = Math.min(L.maxGridW[k], v.width - L.side * 2);
  const tileW = Math.floor((gridW - gap * (columns - 1)) / columns);
  const tileH = Math.round(tileW * L.aspect);
  const usedW = tileW * columns + gap * (columns - 1);
  const gridY = top + headerH;
  const headY = top + headerH / 2;
  // The big card as large as fits between the margins, never past its own width.
  const roomH = v.height - topClear - bottomClear - L.bigAir * 2;
  const bigW = Math.min(L.bigW, v.width - L.side * 4, roomH / L.bigRatio);
  return {
    back: { x: v.left + L.side + backD / 2, y: headY, d: backD },
    count: { x: cx, y: headY },
    grid: {
      x: cx - usedW / 2,
      y: gridY,
      width: usedW,
      height: Math.max(tileH, bottom - gridY),
      columns,
      tileW,
      tileH,
      gap,
    },
    big: { x: cx, y: (top + bottom) / 2, w: Math.round(bigW), h: Math.round(bigW * L.bigRatio) },
    close: { x: v.left + v.width - L.side - backD / 2, y: headY, d: backD },
  };
}
