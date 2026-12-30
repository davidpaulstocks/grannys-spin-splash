/**
 * The code of every world but the first, by file name (docs/LAZY_WORLDS_2026-12-30.md). A chunk made only of a later world's own
 * files (its gang's pack, its stage, and what only such stages share) is written as `assets/place-<name>-<hash>.js`, so the size check
 * (`tools/budget-check.ts`) can leave out what is fetched only where its world is played: one rule, whatever world is added. The check
 * does not take the name's word for it: a `place-` file that a counted file imports outright is counted (`importedOutright`).
 */

/** A file of one later world, or one that only their stages are built from. */
const PLACE_FILE = /\/src\/(?:r3d\/worlds\/|scenes\/carnival\/worlds\/|r3d\/rigged\/rigs\.[a-z]+\.data)/;
export const PLACE_CHUNK = /\/assets\/place-[\w.-]+\.js$/;

export interface ChunkInfo {
  readonly name: string;
  readonly moduleIds: readonly string[];
  readonly isEntry?: boolean;
}

/** Whether every file in the chunk is a later world's own. */
export const isPlaceChunk = (c: ChunkInfo): boolean => {
  const own = c.moduleIds.filter((id) => id.includes('/src/'));
  return !c.isEntry && own.length > 0 && own.every((id) => PLACE_FILE.test(id.split('\\').join('/')));
};

/** Rollup's `chunkFileNames`. */
export const chunkFileNames = (c: ChunkInfo): string =>
  isPlaceChunk(c) ? 'assets/place-[name]-[hash].js' : 'assets/[name]-[hash].js';

/** The `place-` files that `code` imports outright (not by a dynamic import): the browser fetches those with it. */
export const importedOutright = (code: string): string[] =>
  [...code.matchAll(/(?:from|import)\s*["']\.\/(place-[\w.-]+\.js)["']/g)].map((m) => m[1] ?? '');
