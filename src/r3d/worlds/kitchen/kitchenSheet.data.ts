/** Where each picture of the Kitchen's set lies in its one baked sheet (pure: painted at load, nothing is downloaded). */

import { packBoxes, type Box } from '../../look/ground/lookAtlas.data';

export const SHEET_W = 2048;
export const SHEET_H = 1024;

interface Spec {
  readonly name: string;
  readonly w: number;
  readonly h: number;
}

/** Every picture, in the order it is packed. */
export const KITCHEN_SPRITES: readonly Spec[] = [
  { name: 'cabA', w: 256, h: 300 },
  { name: 'cabB', w: 256, h: 300 },
  { name: 'cabC', w: 256, h: 300 },
  { name: 'cabD', w: 256, h: 300 },
  { name: 'upA', w: 256, h: 220 },
  { name: 'upB', w: 256, h: 220 },
  { name: 'window', w: 320, h: 380 },
  { name: 'kettle', w: 120, h: 130 },
  { name: 'jars', w: 150, h: 130 },
  { name: 'utensils', w: 110, h: 160 },
  { name: 'fruit', w: 160, h: 100 },
  { name: 'toaster', w: 130, h: 100 },
  { name: 'breadbin', w: 170, h: 110 },
  { name: 'pot', w: 130, h: 110 },
  { name: 'hPan', w: 110, h: 200 },
  { name: 'hLadle', w: 50, h: 190 },
  { name: 'hWhisk', w: 60, h: 180 },
  { name: 'hColander', w: 110, h: 130 },
  { name: 'towel', w: 90, h: 150 },
  { name: 'rail', w: 420, h: 28 },
  { name: 'clock', w: 120, h: 120 },
  { name: 'stool', w: 130, h: 170 },
  { name: 'bin', w: 120, h: 170 },
  { name: 'stackpots', w: 140, h: 170 },
  { name: 'sack', w: 130, h: 140 },
  { name: 'basket', w: 150, h: 130 },
  { name: 'broom', w: 80, h: 330 },
  { name: 'rug', w: 320, h: 190 },
  { name: 'peas', w: 110, h: 110 },
  { name: 'eggshell', w: 70, h: 60 },
  { name: 'steam', w: 70, h: 110 },
  { name: 'mouse', w: 90, h: 90 },
  { name: 'hole', w: 100, h: 90 },
];

const PACKED = packBoxes(KITCHEN_SPRITES, SHEET_W);
export const KITCHEN_BOXES: Readonly<Record<string, Box>> = PACKED.boxes;

export const boxOfK = (name: string): Box => {
  const b = KITCHEN_BOXES[name];
  if (!b) throw new Error(`kitchen sheet: no picture called ${name}`);
  return b;
};
