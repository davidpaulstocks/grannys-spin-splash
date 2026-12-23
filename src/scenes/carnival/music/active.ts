/**
 * The music of the world now playing, for the few places that cannot be handed it (a coin arriving at the
 * counter, a tough target's note). Set when a world starts, cleared when it stops.
 */

import { audioOrchestra } from '../../../audio/AudioOrchestra';
import type { CarnivalMusic } from './CarnivalMusic';
import type { MusicWatch } from './musicWatch';

let active: CarnivalMusic | null = null;
/** A test read-out can force parts of what the music reads of the game (`__carnivalMusicDebug.force`). */
let forced: Partial<MusicWatch> | null = null;

export function setActiveMusic(m: CarnivalMusic | null): void {
  active = m;
  if (!m) forced = null;
}

export function activeMusic(): CarnivalMusic | null {
  return active;
}

export function setForcedWatch(w: Partial<MusicWatch> | null): void {
  forced = w;
}

export function forcedWatch(): Partial<MusicWatch> | null {
  return forced;
}

/** A coin reached the counter: it chimes up the band's scale. Coins sing only when coins rain, never on a splat. */
export function coinArrived(): void {
  if (active) audioOrchestra.coinLanded(performance.now());
}
