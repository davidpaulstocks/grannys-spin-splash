/**
 * What a first-ever launch into the Garden fetches before its first frame, as plain file names, so the
 * build can ask for them from `index.html` while the main script is still arriving (WP4,
 * `tools/vite/preload3d.ts`). A test keeps the creature list equal to what `CreatureStock` waits for.
 */

/** Files read with `fetch()` (models, `as=fetch`). */
export const GARDEN_FETCH_FILES: readonly string[] = [
  'r3d/diorama/garden_stage.glb',
  'r3d/models/shark_soaker.glb',
  'r3d/creatures/crow_bar.glb',
  'r3d/creatures/crow_dive.glb',
  'r3d/creatures/singer_garden.glb',
  'r3d/creatures/dust_bunny.glb',
  'r3d/creatures/rubber_duck.glb',
  'r3d/creatures/gnome.glb',
  'r3d/creatures/cat.glb',
  'r3d/creatures/bananas.glb',
  'r3d/creatures/sock_puppet.glb',
];

/** Pictures read through an image element (`as=image`). */
export const GARDEN_IMAGE_FILES: readonly string[] = [
  'r3d/diorama/garden_atlas.webp',
  'r3d/diorama/garden_grass.webp',
  'r3d/diorama/garden_props.webp',
];
