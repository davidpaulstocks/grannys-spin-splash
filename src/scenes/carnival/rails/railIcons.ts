/** Which painted instruments the rail spinners wear: the place's own band first, a fixed list to fill. */

import { iconFor, type InstrumentIconId } from '../../../audio/orchestra/icons';
import { resolveScore } from '../../../audio/scores';
import { INSTRUMENT_ART_READY } from '../../../entities/spinner/instrumentArt.data';
import { MAP_PLACES } from '../../../entities/world/mapPlaces.data';
import { FALLBACK_ICONS, RAIL_MAX } from './rails.data';
import { spread } from './railRules';
import { stageOf } from '../wheel/stage';

export interface RailIcon {
  readonly icon: InstrumentIconId;
  /** The band seat that plays it, or null for a fallback with no seat. */
  readonly seat: number | null;
}

/** A place's position on the journey (0 for an unknown place). */
export function placeIndexOf(placeId: string): number {
  return Math.max(
    0,
    MAP_PLACES.findIndex((p) => p.id === placeId),
  );
}

/** A place's stage (worlds freed with the wheel on, its map position without): what the rails and the opening grow with. */
export function stageIndexOf(placeId: string): number {
  return Math.max(0, stageOf(placeId));
}

/** `count` instruments for `placeId`: one painted picture per kind of instrument the band has, spread through its line-up. */
export function railIcons(placeId: string, count: number = RAIL_MAX): RailIcon[] {
  const score = resolveScore(placeId);
  const seen = new Set<InstrumentIconId>();
  const pool: RailIcon[] = [];
  score.lineup.forEach((id, seat) => {
    const part = score.seats.find((p) => p.id === id);
    if (!part) return;
    const icon = iconFor(part);
    if (!INSTRUMENT_ART_READY.includes(icon) || seen.has(icon)) return;
    seen.add(icon);
    pool.push({ icon, seat });
  });
  const out = spread(pool, Math.min(count, pool.length));
  for (const icon of FALLBACK_ICONS) {
    if (out.length >= count) break;
    if (!seen.has(icon)) {
      seen.add(icon);
      out.push({ icon, seat: null });
    }
  }
  return out;
}
