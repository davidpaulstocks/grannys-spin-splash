/**
 * Asserts the game's initial download is under Poki's 8 MB cap (CLAUDE.md §3
 * rule 2). Excludes .map files (sourcemaps are dev-only, not served to
 * players) and the files the game fetches only on demand, after it is
 * playing: today the large `hero.webp` gun pictures, loaded when a gun reveal
 * opens (src/ui/reveal/HeroArt.ts) and never in BootScene. Both figures are
 * printed, so the on-demand weight is never hidden.
 *
 * What counts is what a first-ever launch of a plain build (the zip for Poki, which always opens the
 * Carnival) fetches before its first playable frame, plus what it fetches in the seconds after (the
 * band's recordings, the held launcher's other frames, the Great Gong) and every file no rule names.
 * Checked on 2026-12-23 against the requests of a cold load of `npm run preview` in headless Chrome,
 * desktop and phone: every file fetched before the Carnival's first frame is counted (of a wide picture
 * and its tall twin, the larger). A new picture is counted by default; a rule below may call it on
 * demand only once a load shows it is not fetched before play.
 */

import { readFileSync, statSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import process from 'node:process';

import { importedOutright, PLACE_CHUNK } from './vite/placeChunks.ts';

const BUDGET_BYTES = 8 * 1024 * 1024;
const DIST_DIR = 'dist';
const EXCLUDED_SUFFIXES = ['.map'];
/**
 * Not part of the initial download that is counted: the gun reveal's big pictures, fetched on
 * demand, and each tall picture (a world's tall backdrop, the loading screen's tall backdrop, the
 * Shop's tall frame), which a phone held upright loads IN PLACE OF the wide one: of each pair the
 * larger file is counted (`pairedOnDemand`), so the figure is always the larger case.
 */
const ON_DEMAND_SUFFIXES = ['/hero.webp'];
const TALL_SUFFIX = '_tall.webp';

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
  leaders?: string[];
  ammo?: string[];
  thumbs?: string[];
};
/** A gun's small picture and nozzle point are fetched when the Shop first shows it (since 2026-12-04), bar the guns a first launch loads. */
const GUN_PICTURE = /\/sprites\/guns\/([a-z0-9_]+)\/(?:0\.webp|anchor\.json)$/;
const WORLD_BACKDROP = /\/sprites\/worlds\/([a-z_]+)_bg\.webp$/;
const VISITOR_PICTURE = /\/sprites\/visitors\/([a-z_]+)\.webp$/;
/** The painted world map (tools/stitch-map.py) is fetched when the map screen first opens, never before a first launch's first show. */
const MAP_ART = /\/sprites\/map\//;
/** The painted sticker pictures (ui/stickers2/, loaded by the stickers in the Carnival's late chunk), the Carnival stand-ins (carnival/standins/, behind the play), the bandleaders, the Dry-lings, the new launcher art (public/sprites/launchers/, fetched on demand per docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md 7.2) and the six map objects (tools/bandleader-sheets.json) are fetched by the screens that use them (since 2026-12-08). */
const CHARACTER_ART =
  /\/sprites\/(?:bandleaders|drylings|golden|rig|launchers|bus|paints|villains|ammo|fx|ui\/concert|ui\/stickers2|carnival\/standins|wheel)\//;
/** The map objects; not the cage's two layers, which the Carnival's corner cage shows from its first second. */
const MAP_OBJECT_ART =
  /\/sprites\/ui\/(?:chest_closed|chest_open|watering_can|map_coin|map_star|signpost|cage|padlock)\.webp$/;
/**
 * What the Carnival fetches before its first frame out of folders that are otherwise on demand
 * (tools/initial-art.json): the first world's caged singer ("leaders"), its villain's bombs ("ammo")
 * and the next world's tile, fetched with the first world (src/scenes/carnival/prefetchNext.ts, "thumbs").
 */
const LEADER_PICTURE = /\/sprites\/bandleaders\/([a-z0-9_]+)\.webp$/;
const VILLAIN_AMMO = /\/sprites\/villains\/ammo\/([a-z0-9_]+)\.webp$/;
const WORLD_THUMB = /\/sprites\/worlds\/([a-z0-9_]+)_thumb\.webp$/;
/**
 * Pictures a plain build never fetches before play: the painted instruments (only the old gigs, the Show
 * and the Concert draw them; the Carnival draws none), every granny's poses (the Carnival draws only her
 * back on a giant launcher, fetched behind the play; the loading screen has its own small Granny), the
 * menus' frame, and the gigs' pause and the Show's FIRE buttons (the Carnival's FIRE button is loaded
 * only by a test build, the one place its stick scheme can be picked).
 */
const NEVER_BEFORE_PLAY =
  /\/sprites\/(?:instruments\/|grannies\/|ui\/title_flourish\.webp$|ui\/buttons\/(?:fire|pause)\.webp$)/;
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
/**
 * The HUD's gold purse (docs/PURSE_ART.md, src/scenes/carnival/purse/purseArt.data.ts): its five chest states, icon,
 * three bits and the present are fetched on demand by the HUD's purse, never requested at start-up, so they are not
 * counted (if the purse ever loads them at start-up, take this rule out and the 8 MB cap will say so).
 */
const PURSE_ART = /\/sprites\/ui\/purse\//;
/** The Garden diorama (src/r3d/diorama/, `?diorama=1` in test-link builds only): fetched when its stage plays, never at start-up. Its cover picture (bush and tree) is counted: every player's first Garden plays hide and splash with it. */
const DIORAMA_ART = /\/r3d\/diorama\/(?!garden_cover)/;
/** A launcher's 3D model (src/r3d/models/loadModel.ts): fetched when it is put in Granny's hands, so only the one a first launch holds is counted (tools/initial-art.json "launchers"). */
const LAUNCHER_MODEL = /\/r3d\/models\/([a-z0-9_]+)\.glb$/;
/** The modelled creatures (src/r3d/creatures/) and the cage, padlock and chest (src/r3d/props3d/): fetched with a 3D stage, never at start-up. */
const CREATURE_MODELS = /\/r3d\/(?:creatures|props)\//;
/**
 * The code of every world but the first (docs/LAZY_WORLDS_2026-12-30.md): its gang's pack, its stage, and what only such stages share,
 * imported when that world is about to be played (src/scenes/carnival/worlds/packLoaders.ts, src/r3d/worlds/placeStages.ts), never by a
 * first-ever launch, which opens in the Garden. The build names those files `place-...` (tools/vite/placeChunks.ts). One that a counted
 * file imports outright would be fetched with it, so it is counted all the same (`outright`, below).
 */
const outright = new Set<string>();
const isLaterPlaceCode = (path: string): boolean =>
  PLACE_CHUNK.test(path) && !outright.has(path.slice(path.lastIndexOf('/') + 1));
function isLaterWorldArt(path: string): boolean {
  const model = LAUNCHER_MODEL.exec(path);
  if (model) return !(initialArt.launchers ?? []).includes(model[1] ?? '');
  const launcher = NEW_LAUNCHER_PLAY_ART.exec(path);
  if (launcher) return !(initialArt.launchers ?? []).includes(launcher[1] ?? launcher[2] ?? '');
  const leader = LEADER_PICTURE.exec(path);
  if (leader) return !(initialArt.leaders ?? []).includes(leader[1] ?? '');
  const ammo = VILLAIN_AMMO.exec(path);
  if (ammo) return !(initialArt.ammo ?? []).includes(ammo[1] ?? '');
  const thumb = WORLD_THUMB.exec(path);
  if (thumb) return !(initialArt.thumbs ?? []).includes(thumb[1] ?? '');
  if (NEVER_BEFORE_PLAY.test(path) || DIORAMA_ART.test(path)) return true;
  if (CREATURE_MODELS.test(path) || isLaterPlaceCode(path)) return true;
  if (MAP_ART.test(path) || CHARACTER_ART.test(path) || MAP_OBJECT_ART.test(path)) return true;
  if (PADLOCK_BREAK_ART.test(path) || PURSE_ART.test(path) || LATE_CHUNK.test(path)) return true;
  const backdrop = WORLD_BACKDROP.exec(path);
  if (backdrop) return backdrop[1] !== initialArt.world;
  const gun = GUN_PICTURE.exec(path);
  if (gun) return !initialArt.guns.includes(gun[1] ?? '');
  const visitor = VISITOR_PICTURE.exec(path);
  return visitor !== null && !initialArt.visitors.includes(visitor[1] ?? '');
}

const files = walk(DIST_DIR).sort((a, b) => b.bytes - a.bytes);
for (const f of files)
  if (f.path.endsWith('.js') && !PLACE_CHUNK.test(f.path.split('\\').join('/')))
    for (const name of importedOutright(readFileSync(f.path, 'utf8'))) outright.add(name);
const sizeOf = new Map(files.map((f) => [f.path.split('\\').join('/'), f.bytes]));
const onDemandAlone = (posix: string): boolean =>
  ON_DEMAND_SUFFIXES.some((suffix) => posix.endsWith(suffix)) || isLaterWorldArt(posix);
/** A wide picture and the tall twin a phone held upright loads in place of it (`X.webp` or `X_wide.webp`, and `X_tall.webp`). */
function twinsOf(posix: string): { wide: string; tall: string } | null {
  if (posix.endsWith(TALL_SUFFIX)) {
    const base = posix.slice(0, -TALL_SUFFIX.length);
    const wide = [`${base}.webp`, `${base}_wide.webp`].find((p) => sizeOf.has(p));
    return wide ? { wide, tall: posix } : null;
  }
  const base = posix.replace(/(?:_wide)?\.webp$/, '');
  const tall = `${base}${TALL_SUFFIX}`;
  return posix.endsWith('.webp') && sizeOf.has(tall) ? { wide: posix, tall } : null;
}
/**
 * On demand: a file a rule above names, or the smaller of a wide picture and its tall twin (counting
 * the larger is the worst case either way up); both, when the wide one is on demand. A tall picture
 * with no wide twin is loaded in place of something counted, so it is not counted either.
 */
const isOnDemand = (path: string): boolean => {
  const posix = path.split('\\').join('/');
  if (onDemandAlone(posix)) return true;
  const twins = twinsOf(posix);
  if (!twins) return posix.endsWith(TALL_SUFFIX);
  if (onDemandAlone(twins.wide)) return true;
  const larger =
    (sizeOf.get(twins.tall) ?? 0) > (sizeOf.get(twins.wide) ?? 0) ? twins.tall : twins.wide;
  return posix !== larger;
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
  `  ${format(onDemand).padStart(10)}  fetched on demand or in place of a counted file (gun reveal pictures, tall pictures, the art of every world but the first, the code of every world but the first, the Carnival's late chunk), not counted`,
);
console.log(
  `  ${format(late).padStart(10)}  of which the Carnival's late chunk (assets/lateCarnival-*.js)`,
);
const places = files
  .filter((f) => isLaterPlaceCode(f.path.split('\\').join('/')))
  .reduce((sum, f) => sum + f.bytes, 0);
console.log(
  `  ${format(places).padStart(10)}  of which the code of the later worlds (assets/place-*.js)`,
);
console.log(`  ${format(BUDGET_BYTES).padStart(10)}  budget (Poki 8 MB cap)`);

if (total > BUDGET_BYTES) {
  const over = total - BUDGET_BYTES;
  console.error(`\n✗ Build is over budget by ${format(over)}`);
  process.exit(1);
}

const headroom = BUDGET_BYTES - total;
console.log(`\n✓ Build under budget — ${format(headroom)} headroom\n`);
