/**
 * Asserts the game's initial download is under Poki's 8 MB cap (CLAUDE.md §3
 * rule 2). Excludes .map files (sourcemaps are dev-only, not served to
 * players) and the files the game fetches only on demand, after it is
 * playing: today the large `hero.webp` gun pictures, loaded when a gun reveal
 * opens (src/ui/reveal/HeroArt.ts) and never in BootScene. Both figures are
 * printed, so the on-demand weight is never hidden.
 */

import { readFileSync, statSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import process from 'node:process';

const BUDGET_BYTES = 8 * 1024 * 1024;
const DIST_DIR = 'dist';
const EXCLUDED_SUFFIXES = ['.map'];
/**
 * Not part of the initial download that is counted: the gun reveal's big pictures, fetched on
 * demand, and each tall picture (a world's tall backdrop, the Shop's tall frame), which a phone
 * held upright loads IN PLACE OF the wide one (every tall file is smaller than its wide one, so
 * the counted figure is the larger case).
 */
const ON_DEMAND_SUFFIXES = ['/hero.webp', '_tall.webp'];

interface FileEntry {
  path: string;
  bytes: number;
}

function walk(dir: string): FileEntry[] {
  const out: FileEntry[] = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      out.push(...walk(full));
    } else if (stat.isFile()) {
      if (EXCLUDED_SUFFIXES.some((suffix) => full.endsWith(suffix))) continue;
      out.push({ path: full, bytes: stat.size });
    }
  }
  return out;
}

function format(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

try {
  statSync(DIST_DIR);
} catch {
  console.error(`✗ ${DIST_DIR}/ not found — run \`npm run build\` first`);
  process.exit(1);
}

/**
 * World art fetched when its world is opened (since 2026-11-30): every backdrop and visitor
 * picture except the first world's, which tools/initial-art.json names.
 */
const initialArt = JSON.parse(readFileSync('tools/initial-art.json', 'utf8')) as {
  world: string;
  visitors: string[];
  guns: string[];
  launchers?: string[];
};
/** A gun's small picture and nozzle point are fetched when the Shop first shows it (since 2026-12-04), bar the guns a first launch loads. */
const GUN_PICTURE = /\/sprites\/guns\/([a-z0-9_]+)\/(?:0\.webp|anchor\.json)$/;
const WORLD_BACKDROP = /\/sprites\/worlds\/([a-z_]+)_bg\.webp$/;
const VISITOR_PICTURE = /\/sprites\/visitors\/([a-z_]+)\.webp$/;
/** The painted world map (tools/stitch-map.py) is fetched when the map screen first opens, never before a first launch's first show. */
const MAP_ART = /\/sprites\/map\//;
/** The bandleaders, the Dry-lings, the new launcher art (public/sprites/launchers/, fetched on demand per docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md 7.2) and the six map objects (tools/bandleader-sheets.json) are fetched by the screens that use them (since 2026-12-08). */
const CHARACTER_ART =
  /\/sprites\/(?:bandleaders|drylings|rig|launchers|bus|paints|villains|ui\/concert)\//;
const MAP_OBJECT_ART =
  /\/sprites\/ui\/(?:chest_closed|chest_open|watering_can|map_coin|map_star|signpost|cage|cage_back|cage_front|padlock)\.webp$/;
/**
 * A launcher's new rig frames and projectile (public/sprites/launchers/rig/, ammo/): fetched on demand,
 * except those of the launcher a first-ever launch holds (tools/initial-art.json "launchers"), which the
 * Carnival fetches in its first seconds, so they are counted. Cards and hero pictures are always on demand.
 */
const NEW_LAUNCHER_PLAY_ART =
  /\/sprites\/launchers\/(?:rig\/([a-z0-9_]+)_[abc]|ammo\/([a-z0-9_]+))\.webp$/;
/**
 * The Carnival's premium padlock (src/scenes/carnival/goal/padlockPictures.ts): its Dull, Gold and three
 * gems come with the Carnival's first pictures and ARE counted; Open and the six pieces are only seen at
 * the break after a boss and are fetched behind the play, so they are not.
 */
const PADLOCK_BREAK_ART = /\/sprites\/ui\/padlock2\/(?:open|piece_\d)\.webp$/;
/**
 * The Carnival's late chunk (src/scenes/carnival/late/lateLoader.ts): the unlock moment and the economy
 * loop's late parts, imported once the Carnival has drawn its first frame and first needed at the first
 * purchase, so it is fetched behind the play like the padlock's Open picture and pieces, and not counted.
 */
const LATE_CHUNK = /\/assets\/lateCarnival-[\w-]+\.js$/;
function isLaterWorldArt(path: string): boolean {
  const launcher = NEW_LAUNCHER_PLAY_ART.exec(path);
  if (launcher) return !(initialArt.launchers ?? []).includes(launcher[1] ?? launcher[2] ?? '');
  if (MAP_ART.test(path) || CHARACTER_ART.test(path) || MAP_OBJECT_ART.test(path)) return true;
  if (PADLOCK_BREAK_ART.test(path) || LATE_CHUNK.test(path)) return true;
  const backdrop = WORLD_BACKDROP.exec(path);
  if (backdrop) return backdrop[1] !== initialArt.world;
  const gun = GUN_PICTURE.exec(path);
  if (gun) return !initialArt.guns.includes(gun[1] ?? '');
  const visitor = VISITOR_PICTURE.exec(path);
  return visitor !== null && !initialArt.visitors.includes(visitor[1] ?? '');
}

const files = walk(DIST_DIR).sort((a, b) => b.bytes - a.bytes);
const isOnDemand = (path: string): boolean => {
  const posix = path.split('\\').join('/');
  return ON_DEMAND_SUFFIXES.some((suffix) => posix.endsWith(suffix)) || isLaterWorldArt(posix);
};
const onDemand = files.filter((f) => isOnDemand(f.path)).reduce((sum, f) => sum + f.bytes, 0);
const total = files.reduce((sum, f) => sum + f.bytes, 0) - onDemand;
const late = files
  .filter((f) => LATE_CHUNK.test(f.path.split('\\').join('/')))
  .reduce((sum, f) => sum + f.bytes, 0);

console.log(`\nBuild payload (${DIST_DIR}/, sourcemaps excluded):`);
for (const f of files) {
  console.log(`  ${format(f.bytes).padStart(10)}  ${relative(DIST_DIR, f.path)}`);
}
console.log(`  ${'-'.repeat(10)}`);
console.log(`  ${format(total).padStart(10)}  initial download`);
console.log(
  `  ${format(onDemand).padStart(10)}  fetched on demand or in place of a counted file (gun reveal pictures, tall pictures, the art of every world but the first, the Carnival's late chunk), not counted`,
);
console.log(
  `  ${format(late).padStart(10)}  of which the Carnival's late chunk (assets/lateCarnival-*.js)`,
);
console.log(`  ${format(BUDGET_BYTES).padStart(10)}  budget (Poki 8 MB cap)`);

if (total > BUDGET_BYTES) {
  const over = total - BUDGET_BYTES;
  console.error(`\n✗ Build is over budget by ${format(over)}`);
  process.exit(1);
}

const headroom = BUDGET_BYTES - total;
console.log(`\n✓ Build under budget — ${format(headroom)} headroom\n`);
