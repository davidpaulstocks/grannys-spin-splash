/**
 * Builds the band strip for a carnival scene: the whole band (`BandStripFull`, with its tap into the Band
 * screen and the first show's tour after the banner) when `BAND_STRIP_FULL` is on, else the old strip of
 * freed stickers. Returns what the purpose's frame loop drives.
 */

import type Phaser from 'phaser';

import { saveManager } from '../../../systems/SaveManager';
import { setDebugHook } from '../../../utils/debugHook';
import type { CarnivalFx } from '../CarnivalFx';
import { BandStrip } from '../purpose/BandStrip';
import { bannerAt } from '../purpose/signals';
import { BAND_ON } from './band.data';
import { BAND_STRIP_FULL, STRIP_TOUR } from './bandStrip.data';
import { BandStripFull } from './BandStripFull';
import { BandStripTap, type PullTaker } from './BandStripTap';
import { openBand } from './openBand';
import { setStripFaces } from '../encore/stripFaces';
import { rewardOn } from '../reward/rewardSwitch';
import { playBottom } from '../playArea';
import { isFirstLaunch } from '../resume';
import { tapAllowed, zoneBelowLine } from './stripTapGate';

export interface StripRun {
  update(dtMs: number, hidden: boolean): void;
  destroy(): void;
}

export function attachBandStrip(
  scene: Phaser.Scene,
  placeId: string,
  fx: CarnivalFx | null,
  taker: () => PullTaker | null,
): StripRun {
  // The band is on the pause screen: nothing in play shows it, and no tap in play opens it.
  if (rewardOn()) return { update: () => undefined, destroy: () => undefined };
  const save = saveManager.load();
  if (!BAND_STRIP_FULL) return new BandStrip(scene, save, placeId);
  const strip = new BandStripFull(scene, fx, save, placeId);
  // The press zone stops at the play line: a tap at a creature by the edge never opens the Band.
  const geom = { ...strip.geom, zone: zoneBelowLine(strip.geom.zone, playBottom()) };
  const tap =
    BAND_ON && geom.zone.w > 0
      ? new BandStripTap(scene, geom, (at) => openBand(scene, at), taker)
      : null;
  const firstEver = isFirstLaunch(save);
  let played = 0;
  setDebugHook('__bandStripDebug', { tour: () => strip.tour(), state: () => strip.debug });
  setStripFaces(strip);
  return {
    update(dtMs, hidden) {
      const b = bannerAt(scene);
      if (b !== null && scene.time.now - b >= STRIP_TOUR.afterBannerMs) strip.tour();
      strip.update(dtMs, hidden);
      played += dtMs;
      tap?.setEnabled(!hidden && !strip.touring && tapAllowed(played, firstEver));
    },
    destroy() {
      tap?.destroy();
      setStripFaces(null);
      strip.destroy();
    },
  };
}
