/** Where each hand-modelled prop lies in its atlas, px (written by tools/r3d/props/pack_props.py: do not edit). */

export const COVER_BOXES: Record<string, readonly number[]> = { bush: [0, 0, 560, 337], tree: [563, 0, 440, 506] };
export const PROP_BOXES: Record<string, readonly number[]> = {
  bush_b: [0, 0, 520, 228],
  bush_c: [523, 0, 380, 203],
  hedge: [0, 231, 640, 138],
  stones: [643, 231, 240, 36],
  birdbath: [0, 372, 220, 270],
  barrow: [223, 372, 300, 182],
  fartrees: [0, 645, 640, 189],
};
export const PROPS_SIZE = { w: 1024, h: 837 } as const;
