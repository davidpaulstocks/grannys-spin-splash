/**
 * What the boot scene loads before the Concert's first frame. A Concert launch needs the place it
 * opens in, not the menus' pictures (every world's thumbnail, every granny's portrait, every
 * instrument): those are fetched in the background a few seconds after play has begun
 * (`deferredArt.ts`). Pure, so the plan is unit-tested.
 */

import { INSTRUMENT_ART_READY } from '../entities/spinner/instrumentArt.data';
import { iconFor, type InstrumentIconId } from '../audio/orchestra/icons';
import { resolveScore } from '../audio/scores';

/** What a launch loads before its first scene. */
export interface BootArtPlan {
  /** Every world's small picture (the menus' tiles). */
  readonly worldThumbs: boolean;
  /** Every granny's portrait (the pickers). */
  readonly grannyFronts: boolean;
  /** Every painted instrument, not only the opening place's. */
  readonly allInstruments: boolean;
  /** The title lockup and the Shop's flourish. */
  readonly titleArt: boolean;
  /** The recorded instruments start downloading in the first scene's create, not alongside the art. */
  readonly audioAfterArt: boolean;
}

/** The plan for a launch that goes straight into the Concert (`lean`) or anywhere else. */
export function bootArtPlan(lean: boolean): BootArtPlan {
  return {
    worldThumbs: !lean,
    grannyFronts: !lean,
    allInstruments: !lean,
    titleArt: !lean,
    audioAfterArt: lean,
  };
}

/** The painted instruments `worldId`'s band sits down with, in line-up order, without repeats. */
export function iconsForWorld(worldId: string): readonly InstrumentIconId[] {
  const score = resolveScore(worldId);
  const out: InstrumentIconId[] = [];
  for (const id of score.lineup) {
    const part = score.seats.find((p) => p.id === id);
    if (!part) continue;
    const icon = iconFor(part);
    if (INSTRUMENT_ART_READY.includes(icon) && !out.includes(icon)) out.push(icon);
  }
  return out;
}

/** Painted instruments not in `have`, for the background fetch. */
export function iconsStillToLoad(have: (icon: InstrumentIconId) => boolean): InstrumentIconId[] {
  return INSTRUMENT_ART_READY.filter((icon) => !have(icon));
}
