/**
 * The launcher catalogue as rules (no Phaser, unit-tested in `tests/unit/catalog.test.ts`): the table
 * of `catalog.data.ts` read into rows, and everything the Carnival derives from it (the ladder order,
 * a launcher's tier, payload, pictures). The one source of truth for the Carnival's launchers
 * (docs/CARNIVAL_LAUNCHER_COLLECTION_STRATEGY.md section 10); the Show's ladder (`GUN_LADDER`) is
 * not changed by it.
 */

import { NEW_LAUNCHER_ART } from './art/newArt.data';
import { CATALOG_TABLE, NAMED_COLOURS, TIERS, type Tier } from './catalog.data';
import type {
  EngineId,
  LauncherRow,
  MaterialId,
  PayloadId,
  RigKind,
  ScaleClass,
} from './catalog.types';
import type { LauncherId } from './launcher.types';

/** The eight payloads that are built (today's archetypes). */
export const BUILT_PAYLOADS: readonly LauncherId[] = [
  'bomb',
  'lobber',
  'triple',
  'bouncer',
  'piercer',
  'puddle',
  'rapid',
  'wide',
];

/** What a payload not yet built falls back to (section 3.6: volley to triple, cluster to wide, ...). */
export const PAYLOAD_FALLBACK: Readonly<Record<PayloadId, PayloadId & LauncherId>> = {
  bomb: 'bomb',
  lobber: 'lobber',
  triple: 'triple',
  bouncer: 'bouncer',
  piercer: 'piercer',
  puddle: 'puddle',
  rapid: 'rapid',
  wide: 'wide',
  volley: 'triple',
  cluster: 'wide',
  roller: 'piercer',
  mega: 'lobber',
  geyser: 'wide',
  boomerang: 'bouncer',
  seeker: 'triple',
  sticky: 'puddle',
  wave: 'wide',
  vortex: 'wide',
  freeze: 'puddle',
  bola: 'piercer',
  pinball: 'bouncer',
  rain: 'puddle',
};

/** The phase each payload belongs to (1 built or phase 1B, 2 or 3). */
export const PAYLOAD_PHASE: Readonly<Record<PayloadId, 1 | 2 | 3>> = {
  bomb: 1,
  lobber: 1,
  triple: 1,
  bouncer: 1,
  piercer: 1,
  puddle: 1,
  rapid: 1,
  wide: 1,
  volley: 1,
  cluster: 1,
  roller: 1,
  mega: 1,
  geyser: 2,
  boomerang: 2,
  seeker: 2,
  sticky: 2,
  wave: 3,
  vortex: 3,
  freeze: 3,
  bola: 3,
  pinball: 3,
  rain: 3,
};

/** The scale classes each engine may come in (section 3.3). */
export const ENGINE_CLASSES: Readonly<Record<EngineId, readonly ScaleClass[]>> = {
  sling: [1, 2],
  wrist: [1, 2],
  crossbow: [2, 3, 4, 5],
  spring: [1, 2, 3, 4, 5],
  pump: [1, 2, 3, 4, 5, 6],
  ballista: [3, 4, 5, 6],
  catapult: [1, 2, 3, 4, 5, 6],
  cannon: [2, 3, 4, 5, 6],
  trebuchet: [4, 5, 6],
  colossus: [5, 6],
};

const MATERIALS: readonly MaterialId[] = [
  'water',
  'bubble',
  'slime',
  'jelly',
  'paint',
  'confetti',
  'snow',
  'candy',
  'glitter',
  'ink',
  'steam',
  'fizz',
  'choc',
  'zap',
  'foam',
  'ice',
  'mud',
  'honey',
  'lava',
  'stardust',
];

/** How a launcher's rig is painted: frames where limbs or a small arm move, parts for the giants' arms, else one picture. */
export function rigKindOf(engine: EngineId, scale: ScaleClass): RigKind {
  if (engine === 'trebuchet' || engine === 'colossus') return 'parts';
  if (engine === 'catapult') return scale >= 4 ? 'parts' : 'frames';
  if (engine === 'spring' || engine === 'pump' || engine === 'cannon') return 'one';
  return 'frames';
}

/** The tier of a launcher at `order` (1-based). */
export function tierAt(order: number): Tier {
  return TIERS.find((t) => order <= t.lastOrder) ?? (TIERS[TIERS.length - 1] as Tier);
}

function colourOf(token: string): number {
  const named = NAMED_COLOURS[token];
  if (named !== undefined) return named;
  if (!/^[0-9a-f]{6}$/i.test(token)) throw new Error(`catalogue: bad colour ${token}`);
  return parseInt(token, 16);
}

function oneOf<T extends string>(token: string, allowed: readonly T[], what: string): T {
  if (!(allowed as readonly string[]).includes(token))
    throw new Error(`catalogue: bad ${what} ${token}`);
  return token as T;
}

/** One line of the table as a row; throws on anything malformed, so a typo fails the tests. */
export function parseRow(line: string, order: number): LauncherRow {
  const cols = line.split('|').map((c) => c.trim());
  if (cols.length !== 7) throw new Error(`catalogue: ${cols.length} columns in "${line}"`);
  const [id, name, engineCol, payloadCol, materialCol, colourCol, artCol] = cols as [
    string,
    string,
    string,
    string,
    string,
    string,
    string,
  ];
  const [engineTok = '', scaleTok = ''] = engineCol.split(/\s+/);
  const engine = oneOf(engineTok, Object.keys(ENGINE_CLASSES) as EngineId[], 'engine');
  const scale = Number(scaleTok) as ScaleClass;
  if (!ENGINE_CLASSES[engine].includes(scale))
    throw new Error(`catalogue: ${id}'s ${engine} cannot be class ${scaleTok}`);
  const [payloadTok = '', countTok = '-'] = payloadCol.split(/\s+/);
  const payload = oneOf(payloadTok, Object.keys(PAYLOAD_FALLBACK) as PayloadId[], 'payload');
  const colours = colourCol.split(/\s+/).map(colourOf);
  if (colours.length !== 3) throw new Error(`catalogue: ${id} needs three colours`);
  const tier = tierAt(order);
  const first =
    TIERS.indexOf(tier) > 0 && order === (TIERS[TIERS.indexOf(tier) - 1]?.lastOrder ?? 0) + 1;
  return {
    id,
    name,
    order,
    rarity: tier.rarity,
    engine,
    scale,
    payload,
    fallbackPayload: PAYLOAD_FALLBACK[payload],
    ...(countTok === '-' ? {} : { count: Number(countTok) }),
    material: oneOf(materialCol, MATERIALS, 'material'),
    colours: colours as unknown as readonly [number, number, number],
    rig: rigKindOf(engine, scale),
    opener: first,
    isNew: artCol !== '-',
    artId: artCol === '-' ? id : artCol,
    artReady: hasNewArt(id),
  };
}

/** True when launcher `id`'s own new pictures are cut and have passed the identity gate (`NEW_LAUNCHER_ART`). */
export function hasNewArt(
  id: string,
  table: Readonly<Record<string, unknown>> = NEW_LAUNCHER_ART,
): boolean {
  return Object.prototype.hasOwnProperty.call(table, id);
}

/** Every line of `table` as a row, in order. */
export function parseCatalog(table: string): LauncherRow[] {
  return table
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0)
    .map((l, i) => parseRow(l, i + 1));
}

/** The ninety, lowest first. */
export const LAUNCHER_CATALOG: readonly LauncherRow[] = parseCatalog(CATALOG_TABLE);

/** The Carnival's ladder: launcher ids, lowest first (the starter is rung 0). */
export const CARNIVAL_LADDER: readonly string[] = LAUNCHER_CATALOG.map((r) => r.id);

const BY_ID: ReadonlyMap<string, LauncherRow> = new Map(LAUNCHER_CATALOG.map((r) => [r.id, r]));

/** A launcher's row, or undefined for an id not in the catalogue (a retired blaster). */
export function rowOf(id: string): LauncherRow | undefined {
  return BY_ID.get(id);
}

/**
 * The id whose OLD pictures stand for `id` (itself, or what a new launcher borrows): the side-on
 * blaster picture and the rear views under `sprites/rig/launchers/`. Read `paintingIdOf` for the
 * painting a launcher shows in play, which is its own once its new art is in.
 */
export function artIdOf(id: string): string {
  return BY_ID.get(id)?.artId ?? id;
}

/** The id whose painting is shown for `id` in play: its own once its new art is in (`artReady`), else `artIdOf`. */
export function paintingIdOf(id: string): string {
  const r = BY_ID.get(id);
  return r?.artReady ? r.id : artIdOf(id);
}

/** The payload a launcher throws today: its own when built, else its fallback (a retired blaster gets the plain bomb). */
export function builtPayloadOf(id: string, built: readonly string[] = BUILT_PAYLOADS): LauncherId {
  const r = BY_ID.get(id);
  if (!r) return 'bomb';
  return built.includes(r.payload) ? (r.payload as LauncherId) : (r.fallbackPayload as LauncherId);
}

/** True for a tier's first launcher. */
export function isOpener(id: string): boolean {
  return BY_ID.get(id)?.opener ?? false;
}

/** A launcher's tier index (0 Pocket to 8 Ultimate); its pips are this plus one. */
export function tierIndexOf(id: string): number {
  const r = BY_ID.get(id);
  return r ? TIERS.indexOf(tierAt(r.order)) : 0;
}

/** The new pictures' keys and paths (section 7.2); none is loaded until its row is `artReady`. */
export const launcherCardKey = (id: string): string => `launcher_card_${id}`;
export const launcherCardPath = (id: string): string => `sprites/launchers/${id}/card.webp`;
export const launcherHeroKey = (id: string): string => `launcher_hero_${id}`;
export const launcherHeroPath = (id: string): string => `sprites/launchers/${id}/hero.webp`;
export const launcherAmmoKey = (id: string): string => `launcher_ammo_${id}`;
export const launcherAmmoPath = (id: string): string => `sprites/launchers/ammo/${id}.webp`;
/**
 * A new rig picture (frames a rest, b drawn, c released; a two-part rig's body and its arm far and
 * near): its own key, so it never meets an old frame of the same id.
 */
export type RigPictureId = 'a' | 'b' | 'c' | 'body' | 'armfar' | 'armnear';
export const launcherRigKey = (id: string, pic: RigPictureId): string =>
  `launcher_rig_${id}_${pic}`;
export const launcherRigPath = (id: string, pic: RigPictureId): string =>
  `sprites/launchers/rig/${id}_${pic}.webp`;
export const LAUNCHER_THUMBS_KEY = 'launcher_thumbs';
