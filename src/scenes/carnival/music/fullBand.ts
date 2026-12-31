/** The baseline's switch: the share of layers a world opens with (0 when off, `?fullband=0` in a test-link build). */

import { pageSearch } from '../../../systems/testSave';
import { FULL_BAND, FULL_BAND_ENABLED } from './build.data';

/** Whether the baseline is on: the constant, and not `?fullband=0` (test-link builds only). */
export function fullBandOn(
  search: string = pageSearch(),
  enabled: boolean = FULL_BAND_ENABLED,
): boolean {
  return enabled && new URLSearchParams(search).get('fullband') !== '0';
}

/** The baseline share for this device (0 when off). */
export function fullBandShare(lowPower: boolean, search?: string): number {
  if (!fullBandOn(search)) return 0;
  return lowPower ? FULL_BAND.lowPowerShare : FULL_BAND.share;
}
