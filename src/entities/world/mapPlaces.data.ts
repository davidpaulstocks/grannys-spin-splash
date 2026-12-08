/**
 * Where each place sits on the painted world map (docs/DRY_SPELL_PLAN.md, section 4), and the order
 * of the journey from Granny's garden at the bottom to the Space Station at the top.
 *
 * `x` and `y` are shares of the whole joined map's width and height (0,0 is its top-left corner),
 * read off the ruled previews that `npm run map` writes. The map itself is `public/sprites/map/`.
 *
 * There are two paintings of the same journey: a tall one for an upright screen, scrolled up and
 * down (`MAP_PLACES`, `MAP_ART`), and a wide one for a sideways screen, scrolled left and right
 * with the Garden at the far left and the Space Station at the far right (`MAP_PLACES_WIDE`,
 * `MAP_ART_WIDE`).
 */

export interface MapPlace {
  /** The world's id in WORLD_DEFS. */
  readonly id: string;
  readonly x: number;
  readonly y: number;
}

/** The journey, first stop first. */
export const MAP_PLACES: readonly MapPlace[] = [
  { id: 'garden', x: 0.76, y: 0.962 },
  { id: 'kitchen', x: 0.25, y: 0.931 },
  { id: 'workshop', x: 0.8, y: 0.879 },
  { id: 'toyshop', x: 0.25, y: 0.862 },
  { id: 'funfair', x: 0.8, y: 0.828 },
  { id: 'disco', x: 0.26, y: 0.809 },
  { id: 'bowling', x: 0.7, y: 0.776 },
  { id: 'office', x: 0.31, y: 0.69 },
  { id: 'stadium', x: 0.76, y: 0.661 },
  { id: 'cricket', x: 0.25, y: 0.632 },
  { id: 'car', x: 0.74, y: 0.597 },
  { id: 'train', x: 0.28, y: 0.561 },
  { id: 'saloon', x: 0.74, y: 0.53 },
  { id: 'desert', x: 0.72, y: 0.47 },
  { id: 'jungle', x: 0.25, y: 0.425 },
  { id: 'dino', x: 0.78, y: 0.405 },
  { id: 'beach', x: 0.22, y: 0.362 },
  { id: 'speedboat', x: 0.69, y: 0.349 },
  { id: 'ship', x: 0.27, y: 0.303 },
  { id: 'sea', x: 0.8, y: 0.285 },
  { id: 'castle', x: 0.28, y: 0.209 },
  { id: 'haunted', x: 0.79, y: 0.159 },
  { id: 'mountains', x: 0.25, y: 0.118 },
  { id: 'antarctica', x: 0.82, y: 0.083 },
  { id: 'space', x: 0.22, y: 0.027 },
];

/** The joined map's size in shipped pixels and its slices, top first (mirrors `public/sprites/map/map.json`). */
export const MAP_ART = {
  width: 1080,
  height: 7335,
  slices: [1834, 1834, 1834, 1833],
} as const;

/** The same journey on the wide map, first stop first. */
export const MAP_PLACES_WIDE: readonly MapPlace[] = [
  { id: 'garden', x: 0.031, y: 0.68 },
  { id: 'kitchen', x: 0.071, y: 0.31 },
  { id: 'workshop', x: 0.102, y: 0.63 },
  { id: 'toyshop', x: 0.152, y: 0.27 },
  { id: 'funfair', x: 0.17, y: 0.64 },
  { id: 'disco', x: 0.216, y: 0.3 },
  { id: 'bowling', x: 0.234, y: 0.66 },
  { id: 'office', x: 0.273, y: 0.48 },
  { id: 'stadium', x: 0.339, y: 0.27 },
  { id: 'cricket', x: 0.366, y: 0.65 },
  { id: 'car', x: 0.416, y: 0.24 },
  { id: 'train', x: 0.447, y: 0.65 },
  { id: 'saloon', x: 0.476, y: 0.28 },
  { id: 'desert', x: 0.526, y: 0.27 },
  { id: 'jungle', x: 0.562, y: 0.68 },
  { id: 'dino', x: 0.605, y: 0.35 },
  { id: 'beach', x: 0.63, y: 0.67 },
  { id: 'speedboat', x: 0.659, y: 0.3 },
  { id: 'ship', x: 0.698, y: 0.69 },
  { id: 'sea', x: 0.723, y: 0.35 },
  { id: 'castle', x: 0.792, y: 0.24 },
  { id: 'haunted', x: 0.825, y: 0.58 },
  { id: 'mountains', x: 0.876, y: 0.32 },
  { id: 'antarctica', x: 0.931, y: 0.66 },
  { id: 'space', x: 0.963, y: 0.26 },
];

/** The wide map's size in shipped pixels and its slices' widths, left first (mirrors `public/sprites/map/mapwide.json`). */
export const MAP_ART_WIDE = {
  width: 7335,
  height: 1080,
  slices: [1834, 1834, 1834, 1833],
} as const;
