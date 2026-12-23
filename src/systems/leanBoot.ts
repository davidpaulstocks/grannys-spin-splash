/**
 * What the boot scene loads before the first scene's first frame. A Concert launch needs the place it
 * opens in, not the menus' pictures (every world's thumbnail, every granny's portrait, every
 * instrument): those are fetched in the background a few seconds after play has begun
 * (`deferredArt.ts`). A Carnival launch (every plain build) needs less still: the Carnival draws none
 * of the granny's playing poses (only her back, on a giant launcher, fetched behind the play by
 * `carnival/carnivalLoad.ts`), none of the old gigs' visitors, the Golden Spinner or the gig's pause
 * button, so it leaves them out (2026-12-23: the initial download stood 27.5 KB under Poki's cap).
 * Pure, so the plan is unit-tested.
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
  /** The playing poses (and portrait) of the granny in use. */
  readonly grannyPoses: boolean;
  /** The first world's visitors of the old gigs and the Golden Spinner. */
  readonly gigVisitors: boolean;
  /** The gig's painted pause button. */
  readonly pauseButton: boolean;
}

/** The plan for a launch that goes straight into a place (`lean`: the Concert, the Colour-In Tour or the Carnival), `carnival` the Carnival, or anywhere else. */
export function bootArtPlan(lean: boolean, carnival = false): BootArtPlan {
  return {
    worldThumbs: !lean,
    grannyFronts: !lean,
    allInstruments: !lean,
    titleArt: !lean,
    audioAfterArt: lean,
    grannyPoses: !carnival,
    gigVisitors: !carnival,
    pauseButton: !carnival,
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
