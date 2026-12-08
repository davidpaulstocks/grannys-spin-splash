/**
 * A show's music from the moment its scene opens (the owner: "no audio upon game start, only after 3, 2, 1").
 * The place's bed plays at once, and over it its tune is hummed faintly (`HumDirector`), so when the water
 * starts the first musician they join a tune already under way. The count-in carries on from here rather
 * than restarting the band. The travelling theme (the map's music) fades away as the show begins.
 */

import { audioBus } from '../../audio/AudioBus';
import { audioOrchestra } from '../../audio/AudioOrchestra';
import { menuMusic } from '../../audio/MenuMusic';

/** The travelling theme's fade out as a show opens, ms. */
const TRAVEL_OUT_MS = 350;

/** Opens the show's music: the bed and the hum, seated by `pans` (where each musician stands, -1..1). */
export function openShowMusic(worldId: string, pans: readonly number[]): void {
  menuMusic.release(TRAVEL_OUT_MS);
  audioBus.init();
  audioBus.resume();
  audioBus.fadeIn(0);
  audioOrchestra.hum.enabled = true;
  audioOrchestra.start(worldId, pans);
}

/** The show is over: the hum goes back to being off for the gigs that share the orchestra. */
export function closeShowMusic(): void {
  audioOrchestra.hum.enabled = false;
}
