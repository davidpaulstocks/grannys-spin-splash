/**
 * Fetches what the next place's first frame on the 3D stage needs while this place is still played: the first screen's
 * models, the villain's skeleton and his gang's, one file after another so the play keeps its share of the line and of
 * the page. Everything is kept by its own loader, so the change of world finds it in. Nothing is stood up here: the
 * shared stage data still belongs to the place being played (`overlay.ts`).
 */

import { prefetchFirstScreen } from '../creatures/CreatureStock';
import { planNow } from '../quality/tierNow';
import { creaturesAsked } from '../creatures/creaturesFlag';
import { loadRig } from '../rigged/loadRig';
import { riggedAsked } from '../rigged/riggedFlag';
import { rigsOf } from './placeRigs';
import { STAGE_WORLDS } from './stageWorlds.data';

/** The files of a place built on the Garden's pipeline (its row's `ART`), into the browser's own cache. */
function filesOf(place: string): string[] {
  const row = Object.hasOwn(STAGE_WORLDS, place) ? STAGE_WORLDS[place] : undefined;
  const art = (row?.ART ?? {}) as Readonly<Record<string, unknown>>;
  return Object.values(art).filter((v): v is string => typeof v === 'string' && v.includes('/'));
}

export async function prefetchPlace(place: string): Promise<void> {
  for (const f of filesOf(place)) await fetch(f).then((r) => r.arrayBuffer()).catch(() => undefined);
  if (!planNow().bodies || !creaturesAsked()) return;
  if (riggedAsked()) for (const id of rigsOf(place)) await loadRig(id);
  prefetchFirstScreen(place);
}
