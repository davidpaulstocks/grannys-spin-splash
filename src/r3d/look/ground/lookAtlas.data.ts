/** Where each sprite of the ground look lies in its one baked sheet (pure: the sheet is painted at load, nothing is downloaded). */

export type Box = readonly [number, number, number, number];

export const LOOK_SIZE = 1024;
const PAD = 4;

interface Spec {
  readonly name: string;
  readonly w: number;
  readonly h: number;
}

const many = (name: string, n: number, w: number, h: number): Spec[] =>
  Array.from({ length: n }, (_, i) => ({ name: `${name}${i}`, w, h }));

/** Every sprite, in the order it is packed. */
export const SPRITES: readonly Spec[] = [
  ...many('clump', 4, 192, 160),
  ...many('tuft', 3, 128, 128),
  { name: 'trunk', w: 96, h: 256 },
  { name: 'branch', w: 160, h: 64 },
  { name: 'patchPath', w: 256, h: 128 },
  { name: 'patchDamp', w: 256, h: 128 },
  { name: 'patchClover', w: 256, h: 128 },
  ...['poppy', 'daisy', 'butter', 'lavender', 'corn', 'cosmos'].map((name) => ({
    name,
    w: 64,
    h: 112,
  })),
  ...many('stone', 3, 112, 64),
  ...many('fallen', 2, 48, 32),
  { name: 'twig', w: 112, h: 28 },
  { name: 'mush', w: 80, h: 72 },
  { name: 'pot', w: 80, h: 88 },
  ...many('grain', 2, 64, 256),
  { name: 'moss', w: 112, h: 56 },
  { name: 'daisyDot', w: 32, h: 32 },
];

/** Packs left to right in rows, a pad round each. */
export function packBoxes(
  spec: readonly Spec[],
  size: number = LOOK_SIZE,
): { boxes: Record<string, Box>; used: number } {
  const boxes: Record<string, Box> = {};
  let x = 0;
  let y = 0;
  let row = 0;
  for (const s of spec) {
    if (x + s.w + PAD > size) {
      x = 0;
      y += row + PAD;
      row = 0;
    }
    boxes[s.name] = [x, y, s.w, s.h];
    x += s.w + PAD;
    row = Math.max(row, s.h);
  }
  return { boxes, used: y + row };
}

export const LOOK = packBoxes(SPRITES);
export const LOOK_BOXES = LOOK.boxes;

/** The box of a sprite; a name that is not there is a mistake worth failing loudly. */
export function boxOf(name: string): Box {
  const b = LOOK_BOXES[name];
  if (!b) throw new Error(`no look sprite ${name}`);
  return b;
}
