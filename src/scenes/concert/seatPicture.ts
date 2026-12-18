/** The next musician's instrument as the buy bar and the ghost seat show it. */

import { SPRITE_KEYS } from '../../assets/keys';
import { iconFor, type InstrumentIconId } from '../../audio/orchestra/icons';
import { musicianAt, resolveScore } from '../../audio/scores';

/** The icon of the musician who sits down after `seated` are on stage in `worldId`, if the score has one. */
export function seatIcon(worldId: string, seated: number): InstrumentIconId | undefined {
  const score = resolveScore(worldId);
  const part = score.seats.find((p) => p.id === score.lineup[seated]);
  return part ? iconFor(part) : undefined;
}

/** That musician's painted picture key, or null when there is none to show. */
export function seatPicture(worldId: string, seated: number): string | null {
  const icon = seatIcon(worldId, seated);
  return icon && musicianAt(worldId, seated) ? SPRITE_KEYS.instrumentIcon(icon) : null;
}
