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
  const save = saveManager.load();
  if (!BAND_STRIP_FULL) return new BandStrip(scene, save, placeId);
  const strip = new BandStripFull(scene, fx, save, placeId);
  const tap = BAND_ON
    ? new BandStripTap(scene, strip.geom, (at) => openBand(scene, at), taker)
    : null;
  setDebugHook('__bandStripDebug', { tour: () => strip.tour(), state: () => strip.debug });
  setStripFaces(strip);
  return {
    update(dtMs, hidden) {
      const b = bannerAt(scene);
      if (b !== null && scene.time.now - b >= STRIP_TOUR.afterBannerMs) strip.tour();
      strip.update(dtMs, hidden);
      tap?.setEnabled(!hidden && !strip.touring);
    },
    destroy() {
      tap?.destroy();
      setStripFaces(null);
      strip.destroy();
    },
  };
}
