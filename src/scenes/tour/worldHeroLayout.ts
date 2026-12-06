/**
 * Where everything inside the Worlds hero panel stands (pure, unit-tested):
 * the header band, the eight big gig buttons in two rows of four with their
 * stars, and the JAM button (or its hint line) at the bottom. Positions are
 * from the panel's top-left corner, so the same numbers fit the 500 x 556
 * sideways panel and the 672 x 640 upright one.
 */

import { GIGS_PER_VENUE } from '../../entities/world/gigs.data';

export interface HeroSpot {
  readonly x: number;
  readonly y: number;
}

export interface WorldHeroLayout {
  readonly bandHeight: number;
  /** Centre of the "star n / 24" pill in the band. */
  readonly pill: HeroSpot;
  /** The name's left edge and the widest it may be. */
  readonly nameLeft: number;
  readonly nameMaxWidth: number;
  readonly diameter: number;
  /** Centres of the eight gig buttons, in gig order. */
  readonly gigs: readonly HeroSpot[];
  /** How far under a gig button's centre its three stars sit. */
  readonly starsDrop: number;
  readonly starRadius: number;
  readonly starSpacing: number;
  /** Centre of the JAM button or the line that replaces it. */
  readonly jam: HeroSpot;
  /** Bottom of the lowest gig star row, for tests. */
  readonly gigsBottom: number;
}

export const HERO_BAND_HEIGHT = 120;
export const HERO_PAD = 24;
export const GIG_COLUMNS = 4;
export const GIG_MAX_DIAMETER = 120;
/** Air left between two neighbouring gig buttons. */
const GIG_GAP = 16;
/** A gig button's lip and shadow hang this far under its face. */
const GIG_LIP = 14;
const STAR_RADIUS = 11;
const STAR_SPACING = 26;
const STARS_GAP = 14;
/** The JAM button is a large pill this tall; the hint line fits in the same room. */
const JAM_HEIGHT = 84;
const BLOCK_MARGIN = 16;
const PILL_WIDTH = 190;
const PILL_HALF_HEIGHT = 28;
const NAME_PAD = 20;

/** Lays the hero out for a panel `width` x `height` logical px. */
export function worldHeroLayout(width: number, height: number): WorldHeroLayout {
  const pitch = (width - HERO_PAD * 2) / GIG_COLUMNS;
  const diameter = Math.min(GIG_MAX_DIAMETER, pitch - GIG_GAP);
  const starsDrop = diameter / 2 + GIG_LIP + STARS_GAP;
  const block = diameter / 2 + starsDrop + STAR_RADIUS;
  const jamY = height - HERO_PAD - JAM_HEIGHT / 2;
  const areaTop = HERO_BAND_HEIGHT + BLOCK_MARGIN;
  const areaBottom = jamY - JAM_HEIGHT / 2 - BLOCK_MARGIN;
  const rows = GIGS_PER_VENUE / GIG_COLUMNS;
  const gap = (areaBottom - areaTop - block * rows) / (rows + 1);
  const gigs: HeroSpot[] = [];
  for (let i = 0; i < GIGS_PER_VENUE; i++) {
    const row = Math.floor(i / GIG_COLUMNS);
    const col = i % GIG_COLUMNS;
    gigs.push({
      x: HERO_PAD + pitch * (col + 0.5),
      y: areaTop + gap * (row + 1) + block * row + diameter / 2,
    });
  }
  const last = gigs[gigs.length - 1];
  return {
    bandHeight: HERO_BAND_HEIGHT,
    pill: { x: width - HERO_PAD - PILL_WIDTH / 2, y: HERO_BAND_HEIGHT - PILL_HALF_HEIGHT - 12 },
    nameLeft: HERO_PAD,
    nameMaxWidth: width - HERO_PAD * 2 - PILL_WIDTH - NAME_PAD,
    diameter,
    gigs,
    starsDrop,
    starRadius: STAR_RADIUS,
    starSpacing: STAR_SPACING,
    jam: { x: width / 2, y: jamY },
    gigsBottom: (last?.y ?? 0) + starsDrop + STAR_RADIUS,
  };
}

export { PILL_WIDTH as HERO_PILL_WIDTH, PILL_HALF_HEIGHT as HERO_PILL_HALF_HEIGHT };
