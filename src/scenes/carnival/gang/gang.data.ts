/**
 * The boss's gang (docs/STRATEGY_VILLAINS_2026-12-29.md, Phase 1, owner-approved): everything Granny can
 * hit is a gang member or the gang's loot, so "if it comes at you, it is one of his, soak it". The Garden's
 * gang is ten of Baron Crow-Bar's Scare Crew; each is a first-pass stand-in on an existing picture (and
 * 3D model, where there is one), renamed and given the role and hits of the doc. Every number is here.
 */

/** The kill switch: false and every place throws what it threw. `?gang=0` does the same in a test-link build. */
export const GANG_ON = true;
export const GANG_PARAM = 'gang';
/** The places that have a gang (the others are untouched until their own row exists). */
export const GANG_PLACES: readonly string[] = ['garden', 'workshop'];

export type GangRole =
  | 'fodder'
  | 'flyer'
  | 'sneak'
  | 'shooter'
  | 'thief'
  | 'bruiser'
  | 'carrier'
  | 'miniboss';

/** The Garden's colours: crow purple for the neckerchief, pumpkin orange for its patch, Ink for the brow. */
export const GANG_COLOURS = {
  cloth: 0x7b3fa0,
  patch: 0xff8a2b,
  brow: 0x1f2138,
  edge: 0xf5f2e8,
} as const;

/** Where on a body the gang's marks sit, as shares of its size from its middle (down is positive); each member may move them. */
export const MARK_AT = { brow: { x: 0, y: -0.12 }, scarf: { x: 0, y: 0.26 } } as const;
/** How big the marks are as shares of the body's size, and the least a brow is drawn, px (so a small body still reads angry). */
export const MARK_SIZE = { brow: 0.52, scarf: 0.34, browMinPx: 46, scarfMinPx: 30 } as const;
/** Half sizes of the baked marks, logical px (a mark is shown at a scale of its wanted width over twice this). */
export const BROW_R = 60;
export const SCARF_R = 44;
/** Hidden below this share of its full opacity, so a faded or ghosted body wears nothing. */
export const MARK_DEPTH = 11.5;
export const MARKS_MAX = 24;

export interface GangMember {
  readonly id: string;
  /** What the doc calls it (debug read-out and the funnel; never drawn at a child). */
  readonly name: string;
  readonly role: GangRole;
  /** The painted picture it wears for now: a visitor or a regular, by id. */
  readonly art: { readonly type: 'visitor' | 'regular'; readonly id: string };
  readonly kind: 'plain' | 'treat' | 'baddie' | 'thief' | 'blocker' | 'giant';
  readonly behaviour: string;
  readonly size: number;
  readonly hp: number;
  readonly speed: number;
  readonly gold: number;
  readonly minWave: number;
  readonly weight: number;
  /** How it is on the lawn (`grounded`). */
  readonly motion: 'ground' | 'hover' | 'fly' | 'mixed' | 'still';
  /** Its marks sit here instead of `MARK_AT` (shares of size). */
  readonly brow?: { readonly x: number; readonly y: number };
  readonly scarf?: { readonly x: number; readonly y: number };
  /** Its marks are drawn this much of the usual size (a giant's are already big). */
  readonly markScale?: number;
}

export const GARDEN_GANG: readonly GangMember[] = [
  {
    id: 'gang_crowling',
    name: 'Crowling',
    role: 'flyer',
    art: { type: 'regular', id: 'crow_dive' },
    kind: 'baddie',
    behaviour: 'zigzag',
    size: 130,
    hp: 1,
    speed: 330,
    gold: 14,
    minWave: 1,
    weight: 9,
    motion: 'fly',
    brow: { x: 0.04, y: -0.1 },
    scarf: { x: 0, y: 0.24 },
  },
  {
    id: 'gang_pip',
    name: 'Pumpkin Pip',
    role: 'fodder',
    art: { type: 'visitor', id: 'pumpkin' },
    kind: 'baddie',
    behaviour: 'bounce',
    size: 120,
    hp: 1,
    speed: 240,
    gold: 14,
    minWave: 1,
    weight: 9,
    motion: 'ground',
    brow: { x: 0, y: -0.06 },
    scarf: { x: 0, y: 0.3 },
  },
  {
    id: 'gang_slug',
    name: 'Slug Thug',
    role: 'fodder',
    art: { type: 'regular', id: 'sock_puppet' },
    kind: 'baddie',
    behaviour: 'bounce',
    size: 120,
    hp: 1,
    speed: 200,
    gold: 14,
    minWave: 1,
    weight: 8,
    motion: 'ground',
  },
  {
    id: 'gang_mole',
    name: 'Mole Miner',
    role: 'sneak',
    art: { type: 'visitor', id: 'mole' },
    kind: 'baddie',
    behaviour: 'sway',
    size: 120,
    hp: 1,
    speed: 170,
    gold: 18,
    minWave: 2,
    weight: 6,
    motion: 'mixed',
    brow: { x: 0, y: -0.1 },
  },
  {
    id: 'gang_rat',
    name: 'Loot Rat',
    role: 'carrier',
    art: { type: 'visitor', id: 'raccoon' },
    kind: 'baddie',
    behaviour: 'dash',
    size: 120,
    hp: 1,
    speed: 560,
    gold: 70,
    minWave: 2,
    weight: 5,
    motion: 'ground',
  },
  {
    id: 'gang_magpie',
    name: 'Magpie Pincher',
    role: 'thief',
    art: { type: 'regular', id: 'magpie_bandit' },
    kind: 'thief',
    behaviour: 'zigzag',
    size: 130,
    hp: 1,
    speed: 500,
    gold: 30,
    minWave: 2,
    weight: 5,
    motion: 'fly',
  },
  {
    id: 'gang_wasp',
    name: 'Wasp Bomber',
    role: 'shooter',
    art: { type: 'regular', id: 'hairdryer_hornet' },
    kind: 'baddie',
    behaviour: 'zigzag',
    size: 110,
    hp: 1,
    speed: 440,
    gold: 22,
    minWave: 2,
    weight: 7,
    motion: 'fly',
  },
  {
    id: 'gang_gnome',
    name: 'Grim Gnome',
    role: 'bruiser',
    art: { type: 'visitor', id: 'gnome' },
    kind: 'baddie',
    behaviour: 'bounce',
    size: 140,
    hp: 2,
    speed: 230,
    gold: 28,
    minWave: 3,
    weight: 5,
    motion: 'mixed',
    brow: { x: 0, y: -0.02 },
    scarf: { x: 0, y: 0.2 },
  },
  {
    id: 'gang_snail',
    name: 'Snail Tank',
    role: 'bruiser',
    art: { type: 'regular', id: 'grumpy_pot' },
    kind: 'baddie',
    behaviour: 'drift',
    size: 150,
    hp: 3,
    speed: 120,
    gold: 34,
    minWave: 4,
    weight: 4,
    motion: 'ground',
  },
  {
    id: 'gang_sergeant',
    name: 'Straw Sergeant',
    role: 'miniboss',
    art: { type: 'regular', id: 'grump' },
    kind: 'giant',
    behaviour: 'hover',
    size: 400,
    hp: 3,
    speed: 70,
    gold: 220,
    minWave: 99,
    weight: 0,
    motion: 'hover',
    brow: { x: 0, y: -0.16 },
    scarf: { x: 0, y: 0.3 },
    markScale: 0.55,
  },
];

/** Gold, faceless loot a Garden wave may still throw (a trophy and a crown; the Loot Rat carries the rest). */
export const GARDEN_LOOT: readonly string[] = ['trophy', 'crown'];

/** What the Garden's waves throw, by wave theme (the theme's pace, shape and colour stay). `lead` is thrown first; an icon is the wave's picture. */
export const GARDEN_THEMES: Readonly<
  Record<string, { icon: string; pool: readonly string[]; lead?: string }>
> = {
  stampede: { icon: 'gang_pip', pool: ['gang_pip', 'gang_slug'] },
  bouncy: { icon: 'gang_slug', pool: ['gang_slug', 'gang_pip', 'gang_mole'] },
  flyers: { icon: 'gang_crowling', pool: ['gang_crowling', 'gang_wasp'] },
  treats: { icon: 'trophy', pool: ['trophy', 'crown', 'gang_rat'] },
  thieves: { icon: 'gang_magpie', pool: ['gang_magpie', 'gang_rat'] },
  knights: { icon: 'gang_snail', pool: ['gang_snail', 'gang_gnome'] },
  bigone: {
    icon: 'gang_sergeant',
    pool: ['gang_pip', 'gang_crowling', 'gang_mole'],
    lead: 'gang_sergeant',
  },
};

/** The first seconds of a Garden run draw only from these (the gang's gentlest, and gold). */
export const GARDEN_EARLY: readonly string[] = ['gang_pip', 'gang_slug', 'gang_crowling', 'trophy'];

/** The cute characters that leave the Garden's targets for good: friends are scenery or retired. */
export const RETIRED_FROM_GARDEN: readonly string[] = [
  'cat',
  'bumblebee',
  'pigeon',
  'seagull',
  'balloon_dog',
  'bananas',
  'rubber_duck',
  'cupcake',
  'piggy_bank',
  'dust_bunny',
  'plug_imp',
  'mime_pigeon',
  'mop',
  'sock_puppet',
  'ball_of_wool',
  'moth_squad',
  'gnome',
  'bounce_garden',
  'bigone_garden',
];

/** The exits a gang member takes (comic, never an explosion): a plop and a slide, a whirl off the stage, a cartwheel, a flip. */
export const GANG_EXITS: Readonly<Record<'fodder' | 'thief' | 'big', readonly string[]>> = {
  fodder: ['flop', 'spinfly', 'fling', 'flip'],
  thief: ['fling', 'spinfly', 'flip'],
  big: ['spinfly', 'flip'],
};

/** Only these may be angry (throw): the shooters (doc item 8). */
export const GANG_SHOOTERS: readonly string[] = ['gang_wasp'];

/** A struck gang member (more than one hit): soggy and dizzy, never gold. */
export const BADDIE_RECIPES = {
  dormant: { scale: 1, sway: 0.04, swaySpeed: 2.2, pulse: 0.02, pulseSpeed: 3 },
  activated: { scale: 0.94, sway: 0.16, swaySpeed: 8, pulse: 0.035, pulseSpeed: 7 },
} as const;
