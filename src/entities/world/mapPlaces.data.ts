/**
 * Where each place sits on the painted world map (docs/DRY_SPELL_PLAN.md, section 4), and the order
 * of the journey from Granny's garden at the bottom to the Space Station at the top.
 *
 * `x` and `y` are shares of the whole joined map's width and height (0,0 is its top-left corner),
 * read off the ruled previews that `npm run map` writes. The map itself is `public/sprites/map/`.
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
