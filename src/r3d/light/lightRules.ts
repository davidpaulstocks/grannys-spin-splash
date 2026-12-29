/** Which light a place stands in (pure over its inputs, unit-tested), and that light as the stage's shader takes it. */

import { featureOn } from '../../systems/featureSwitch';
import { AIR } from '../diorama/diorama.data';
import {
  LIGHT_ROWS,
  LIGHT_ROWS_ON,
  type LightRow,
  type Mul,
  type StageLight,
} from './lightRows.data';

/** The light the stage had before there were rows: nothing changed. */
export const PLAIN_STAGE: StageLight = {
  sun: [1, 1, 1],
  sky: [1, 1, 1],
  haze: AIR.haze,
  shadow: AIR.shadow,
  ray: [1, 1, 1],
};

export const lightRowsOn = (): boolean => featureOn('light', LIGHT_ROWS_ON);

/** The row of `placeId` (the Garden's where there is none), or null with the rows switched off. */
export function lightRow(
  placeId: string | undefined,
  on: boolean = lightRowsOn(),
): LightRow | null {
  if (!on) return null;
  const own =
    placeId !== undefined && Object.hasOwn(LIGHT_ROWS, placeId) ? LIGHT_ROWS[placeId] : undefined;
  return own ?? LIGHT_ROWS.garden ?? null;
}

export const stageLight = (placeId: string | undefined, on?: boolean): StageLight =>
  lightRow(placeId, on)?.stage ?? PLAIN_STAGE;

/** A multiplier as a picture's tint: a tint can only darken, so the brightest of the three is taken as 1. */
export function mulTint(m: Mul): number {
  const top = Math.max(...m, 0.001);
  const [r, g, b] = m.map((v) => Math.round((v / top) * 255));
  return ((r ?? 255) << 16) | ((g ?? 255) << 8) | (b ?? 255);
}
