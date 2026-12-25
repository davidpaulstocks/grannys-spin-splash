/** Starts the villain from second 0 on a first-ten Garden (from `attachFirst10`), or null: the switch is off or his picture is missing. */

import type { ScenePieces } from '../sceneHosts';
import { OPENING_VILLAIN } from './opening.data';
import { OpeningStory } from './OpeningStory';

export function startOpening(pieces: ScenePieces, on = OPENING_VILLAIN): OpeningStory | null {
  if (!on) return null;
  const story = new OpeningStory(pieces);
  if (story.ready) return story;
  story.destroy();
  return null;
}
