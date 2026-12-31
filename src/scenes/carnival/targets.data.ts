/**
 * The carnival's target types (about 28): each is a painted visitor or instrument with a behaviour,
 * a size, hits to pop, gold and the first wave of the round it may appear in. Boss defs carry
 * `boss: true` and are chosen by the director, never by weight.
 */

import type { VisitorId } from '../../entities/visitor/visitor.types';

import { PLACE_BOSS_TARGETS } from './bosses/placeBossTargets';
import { SET_PIECE_MOVES } from './setpiece/setPieceMoves';
import { SET_PIECE_TARGETS } from './setpiece/setPieceTargets';
import { GANG_TARGETS } from './gang/gangDefs';
import { PLACE_CAST_TARGETS } from './waves/placeCastTargets';
import { bossHurtKey, regularFlungKey } from './regulars';
import { BIGGER_ROWS } from './targets.bigger.data';

export type TargetKind = 'plain' | 'treat' | 'baddie' | 'thief' | 'blocker' | 'giant' | 'singer';
export const BEHAVIOUR_IDS = [
  'straight',
  'arc',
  'zigzag',
  'bounce',
  'orbit',
  'drift',
  'ghost',
  'rise',
  'dash',
  'sway',
  'hover',
  'anchor',
  ...SET_PIECE_MOVES,
] as const;
export type BehaviourId = (typeof BEHAVIOUR_IDS)[number];

export type TargetArt =
  | { readonly type: 'visitor'; readonly id: VisitorId }
  | { readonly type: 'leader'; readonly id: string }
  | { readonly type: 'regular'; readonly id: string }
  /** A picture drawn in code and baked once (the big moments' balloon and pinata): `key` is its texture. */
  | { readonly type: 'baked'; readonly key: string };

export interface TargetDef {
  readonly id: string;
  readonly art: TargetArt;
  readonly kind: TargetKind;
  readonly behaviour: BehaviourId;
  /** Longest side of the picture on screen, px (before the portrait scale). */
  readonly size: number;
  /** Hits to pop. */
  readonly hp: number;
  /** Hits a shield soaks up before the body can be hurt (0: none). */
  readonly shield: number;
  /** Base speed, px/s. */
  readonly speed: number;
  /** Gold when popped (before combo and baddie bonus). */
  readonly gold: number;
  /** The first wave of a round it may appear in, 1 to 6. */
  readonly minWave: number;
  /** Weight in the director's draw. */
  readonly weight: number;
  readonly boss?: true;
  /** Optional painted pictures (texture keys) for dormant, activated and showpiece; missing ones fall back to the code transform. */
  readonly states?: readonly string[];
  /** The painted flung picture (texture key) swapped in when a hit sends it flying. */
  readonly flung?: string;
  /** A boss's painted staggered picture (texture key), flashed on every hit. */
  readonly hurt?: string;
  /** A place villain's painted poses (texture keys), swapped by state (idle, wind-up, hurt, defeated). */
  readonly poses?: {
    readonly idle: string;
    readonly windup: string;
    readonly hurt: string;
    readonly defeated?: string;
    readonly laugh?: string;
  };
}

/** Bosses that have a painted staggered picture (`<visitor id>_hurt.webp`). */
const BOSS_WITH_HURT: readonly string[] = ['boss_bloomers', 'boss_dragon', 'boss_chest'];

const v = (id: VisitorId): TargetArt => ({ type: 'visitor', id });
const l = (id: string): TargetArt => ({ type: 'leader', id });
const r = (id: string): TargetArt => ({ type: 'regular', id });

/** One row per type: id, art, kind, behaviour, size, hp, shield, speed, gold, minWave, weight, boss. */
export type Row = readonly [
  string,
  TargetArt,
  TargetKind,
  BehaviourId,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  boolean,
];

const MAIN_ROWS: readonly Row[] = [
  ['cupcake', v('cupcake'), 'treat', 'straight', 120, 1, 0, 230, 12, 1, 10, false],
  ['balloons', v('balloons'), 'plain', 'rise', 150, 1, 0, 150, 10, 1, 10, false],
  ['rubber_duck', v('rubber_duck'), 'plain', 'sway', 120, 1, 0, 170, 10, 1, 9, false],
  ['seagull', v('seagull'), 'plain', 'zigzag', 130, 1, 0, 330, 14, 1, 8, false],
  ['piggy_bank', v('piggy_bank'), 'treat', 'arc', 130, 1, 0, 420, 30, 1, 7, false],
  ['squirrel', v('squirrel'), 'plain', 'dash', 74, 1, 0, 780, 36, 2, 7, false],
  ['pigeon', v('pigeon'), 'plain', 'arc', 110, 1, 0, 380, 12, 1, 7, false],
  ['candyfloss', v('candyfloss'), 'plain', 'drift', 150, 1, 0, 110, 18, 2, 6, false],
  ['trophy', v('trophy'), 'treat', 'ghost', 120, 1, 0, 160, 70, 2, 5, false],
  ['flamingo', v('flamingo'), 'plain', 'bounce', 170, 1, 0, 260, 20, 2, 6, false],
  ['watering_can', v('watering_can'), 'plain', 'orbit', 130, 1, 0, 1.6, 22, 2, 5, false],
  ['bananas', v('bananas'), 'plain', 'bounce', 120, 1, 0, 330, 14, 1, 6, false],
  ['tea_towel', v('tea_towel'), 'baddie', 'drift', 170, 1, 0, 140, 20, 2, 5, false],
  ['gnome', v('gnome'), 'baddie', 'bounce', 140, 2, 2, 240, 28, 3, 5, false],
  ['parrot', v('parrot'), 'baddie', 'zigzag', 130, 1, 0, 380, 26, 2, 5, false],
  ['dodgem', v('dodgem'), 'baddie', 'dash', 150, 1, 0, 620, 34, 3, 5, false],
  // The regulars (R1): the funny household things that turn up in every world.
  ['sock_puppet', r('sock_puppet'), 'plain', 'bounce', 120, 1, 0, 260, 14, 2, 7, false],
  ['rubber_chicken', r('rubber_chicken'), 'plain', 'arc', 150, 1, 0, 400, 16, 2, 6, false],
  ['chatter_teeth', r('chatter_teeth'), 'baddie', 'dash', 110, 1, 0, 560, 22, 2, 6, false],
  ['balloon_dog', r('balloon_dog'), 'plain', 'rise', 150, 1, 0, 140, 12, 2, 6, false],
  ['jelly', r('jelly'), 'baddie', 'sway', 130, 1, 0, 150, 20, 3, 5, false],
  ['tea_cosy_ghost', r('tea_cosy_ghost'), 'baddie', 'ghost', 140, 1, 0, 170, 22, 3, 5, false],
  // Weight 0: only the Gong's rare roll throws it (gong/gong.data.ts).
  // The regulars (R0): painted idle and flung pictures, the first things anyone shoots.
  ['dust_bunny', r('dust_bunny'), 'baddie', 'bounce', 130, 1, 0, 230, 14, 1, 9, false],
  ['plug_imp', r('plug_imp'), 'baddie', 'zigzag', 120, 1, 0, 340, 16, 1, 8, false],
  ['mime_pigeon', r('mime_pigeon'), 'baddie', 'sway', 140, 1, 0, 160, 18, 1, 7, false],
  ['mop', r('mop'), 'baddie', 'drift', 170, 1, 0, 130, 20, 1, 6, false],
  ['tumble_dryer', r('tumble_dryer'), 'baddie', 'bounce', 140, 1, 0, 250, 22, 1, 3, false],
  ['penny_pincher', r('penny_pincher'), 'thief', 'dash', 120, 1, 0, 480, 26, 2, 4, false],
  ['golden_trophy', v('trophy'), 'treat', 'arc', 130, 1, 0, 300, 400, 1, 0, false],
  ['crown', v('crown'), 'treat', 'ghost', 110, 1, 0, 190, 90, 3, 4, false],
  ['treasure_chest', v('treasure_chest'), 'treat', 'sway', 150, 2, 2, 120, 140, 4, 3, false],
  ['cat', v('cat'), 'thief', 'zigzag', 140, 1, 0, 320, 30, 2, 4, false],
  ['crab', v('crab'), 'thief', 'dash', 130, 1, 0, 520, 30, 3, 3, false],
  ['monkey', v('monkey'), 'thief', 'arc', 140, 1, 0, 460, 30, 4, 3, false],
  ['umbrella', v('umbrella'), 'blocker', 'anchor', 170, 3, 0, 0, 30, 2, 4, false],
  ['dust_sheet', v('dust_sheet'), 'blocker', 'anchor', 190, 4, 0, 0, 40, 3, 3, false],
  // Weight 0: the pink bloomers are the Garden's boss; each world's big-one wave has its own giant (`waves/placeCast.data.ts`).
  ['bloomers', v('bloomers'), 'giant', 'hover', 400, 32, 0, 70, 220, 4, 0, false],
  ['singer_garden', l('garden'), 'singer', 'bounce', 200, 4, 0, 230, 0, 1, 0, false],
  ['singer_kitchen', l('kitchen'), 'singer', 'drift', 200, 4, 0, 110, 0, 1, 0, false],
  ['singer_jungle', l('jungle'), 'singer', 'orbit', 200, 4, 0, 1.2, 0, 1, 0, false],
  ['singer_funfair', l('funfair'), 'singer', 'bounce', 200, 4, 0, 260, 0, 1, 0, false],
  ['singer_disco', l('disco'), 'singer', 'sway', 200, 4, 0, 110, 0, 1, 0, false],
  ['singer_beach', l('beach'), 'singer', 'drift', 200, 4, 0, 120, 0, 1, 0, false],
  ['singer_castle', l('castle'), 'singer', 'orbit', 200, 4, 0, 1.0, 0, 1, 0, false],
  ['singer_haunted', l('haunted'), 'singer', 'sway', 200, 4, 0, 120, 0, 1, 0, false],
  ['boss_bloomers', v('bloomers'), 'giant', 'hover', 520, 0, 0, 90, 0, 1, 0, true],
  ['boss_dragon', v('baby_dragon'), 'giant', 'hover', 500, 0, 0, 110, 0, 1, 0, true],
  ['boss_chest', v('treasure_chest'), 'giant', 'hover', 480, 0, 0, 100, 0, 1, 0, true],
  ['boss_crab', r('crab_king'), 'giant', 'hover', 520, 0, 0, 100, 0, 1, 0, true],
];

const ROWS: readonly Row[] = [...MAIN_ROWS, ...BIGGER_ROWS];

export const TARGET_DEFS: readonly TargetDef[] = ROWS.map(
  ([id, art, kind, behaviour, size, hp, shield, speed, gold, minWave, weight, boss]) => ({
    id,
    art,
    kind,
    behaviour,
    size,
    hp,
    shield,
    speed,
    gold,
    minWave,
    weight,
    ...(boss ? { boss: true as const } : {}),
    ...(art.type === 'regular' ? { flung: regularFlungKey(art.id) } : {}),
    ...(art.type === 'visitor' && BOSS_WITH_HURT.includes(id) ? { hurt: bossHurtKey(art.id) } : {}),
    ...(art.type === 'regular' && boss ? { hurt: regularFlungKey(art.id) } : {}),
  }),
);

/** The singing characters (friendly: they are drenched, not popped). */
export const SINGER_DEF_IDS: readonly string[] = TARGET_DEFS.filter((d) => d.kind === 'singer').map(
  (d) => d.id,
);
/** The first seconds are only these funny, gold-paying characters. */
export const EARLY_IDS: readonly string[] = [
  'dust_bunny',
  'plug_imp',
  'mime_pigeon',
  'mop',
  'cat',
  'gnome',
  'crab',
  'squirrel',
  'piggy_bank',
  'trophy',
  'bananas',
  'rubber_duck',
];
/** The boss defs in the order they are met. */
export const BOSS_DEF_IDS: readonly string[] = [
  'boss_bloomers',
  'boss_dragon',
  'boss_chest',
  'boss_crab',
];

const BY_ID = new Map(
  [
    ...TARGET_DEFS,
    ...PLACE_BOSS_TARGETS,
    ...SET_PIECE_TARGETS,
    ...PLACE_CAST_TARGETS,
  ].map((d) => [d.id, d] as const),
);

/** The def called `id`; throws on a typo so a bad table fails at once. */
export function targetDef(id: string): TargetDef {
  // The gangs' are looked up as they stand: a later place's join when its pack arrives.
  const def = BY_ID.get(id) ?? GANG_TARGETS.find((d) => d.id === id);
  if (!def) throw new Error(`Unknown carnival target: ${id}`);
  return def;
}
