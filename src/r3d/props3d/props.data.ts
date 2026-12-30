/**
 * The cage, its padlock and the treasure chest as models (docs/UNIFY3D_2026-12-30.md): each is printed
 * from its Blender model onto the canvas of the painting it replaces, so whatever wore the painting wears
 * the model; and turned a little each way, so what rattles or slides turns as a solid thing does.
 * Every number is here.
 */

import type { CreatureKind, Face, Rgb } from '../creatures/cast.data';
import { SPRITE_KEYS } from '../../assets/keys';

export type PropId = 'cage' | 'padlock' | 'chest';
export const propPath = (id: PropId): string => `r3d/props/${id}.glb`;

/** One prop as a creature's batch draws it: the lid and the shackle are its limbs (`swing` is their angle, radians). */
export const PROP_KINDS: Readonly<Record<PropId, CreatureKind>> = {
  cage: { look: 'plain', hz: 0, turn: 0, rest: 0, limbs: {}, wet: [1, 1, 1] },
  padlock: {
    look: 'metal',
    hz: 0,
    turn: 0,
    rest: 0,
    limbs: { shackle: { axis: 'z', swing: 1 } },
    wet: [1, 1, 1],
  },
  chest: {
    look: 'wood',
    hz: 0,
    turn: 0,
    rest: 0,
    limbs: { lid: { axis: 'x', swing: -1 } },
    wet: [1, 1, 1],
  },
};

/** One picture of a sheet: how the prop stands in it, and the painting it goes in place of (none: a turn only). */
export interface Cell {
  readonly name: string;
  readonly yaw: number;
  readonly swing?: number;
  readonly face?: Face;
  readonly tint?: Rgb;
  /** Drawn at this share of its size and this far down, where it would leave its canvas. */
  readonly size?: number;
  readonly down?: number;
  /** The painting's texture key this picture takes the place of. */
  readonly paints?: string;
}

/** One print: a row of pictures of one prop, each on the painting's own canvas. */
export interface Sheet {
  readonly id: SheetId;
  readonly prop: PropId;
  /** The painting's canvas, px. */
  readonly w: number;
  readonly h: number;
  /** The model's unit, px (`Prop(..., unit)` in its script). */
  readonly unit: number;
  readonly pitch: number;
  /** Only this part of the model (none: all of it, by its faces). */
  readonly part?: string;
  /** The model's middle is this far off the canvas's, px right and down. */
  readonly at: readonly [number, number];
  readonly cells: readonly Cell[];
}
export type SheetId = 'cage_back' | 'cage_front' | 'padlock' | 'chest' | 'chest_open';

/** How many turns a thing is printed in (an odd number: the middle one is the painting's own view), and how far each way, radians. */
export const TURNS = { count: 7, cage: 0.13, padlock: 0.6, chest: 0.42 } as const;

/** The view of the chest: a little above it and round to its side, as it was painted. */
const CHEST_YAW = 0.5;
/** The lid: shut, ajar, on its way, and open. */
export const LID = { ajar: 0.32, open: 1.3, steps: 3, ms: 260 } as const;

/** The hanging cage's swing: swings a second and how much of the reach at rest; shaken this hard (px) it goes all the way, this quickly. */
export const SWAY = { hz: 0.4, rest: 0.55, shakePx: 5, shakeHz: 7 } as const;

const turns = (reach: number, from: number, own: (turn: number) => Partial<Cell>): Cell[] =>
  Array.from({ length: TURNS.count }, (_, i) => {
    const k = (i / (TURNS.count - 1)) * 2 - 1;
    return { name: `t${i}`, yaw: from + k * reach, ...own(i) };
  });
const MIDDLE = (TURNS.count - 1) / 2;
const cageTurns = (key: string): Cell[] =>
  turns(TURNS.cage, 0, (i) => (i === MIDDLE ? { paints: key } : {}));

/** The cage's canvas is the painted layers' own; they are seen from a little above. */
const CAGE = { prop: 'cage', w: 286, h: 360, unit: 348, pitch: 0.13, at: [0, -3] } as const;
const CHEST = { prop: 'chest', w: 320, h: 243, unit: 292, pitch: 0.36, at: [6, 19] } as const;

const chestKey = (n: number): string => `purse_chest_${n}`;

export const SHEETS: readonly Sheet[] = [
  {
    ...CAGE,
    id: 'cage_front',
    part: 'near',
    cells: cageTurns(SPRITE_KEYS.mapObject('cage_front')),
  },
  { ...CAGE, id: 'cage_back', part: 'far', cells: cageTurns(SPRITE_KEYS.mapObject('cage_back')) },
  {
    id: 'padlock',
    prop: 'padlock',
    w: 240,
    h: 320,
    unit: 320,
    pitch: 0,
    at: [0, 0],
    cells: [
      { name: 'gold', yaw: 0, paints: SPRITE_KEYS.padlock2('gold') },
      { name: 'dull', yaw: 0, paints: SPRITE_KEYS.padlock2('dull'), tint: [0.6, 0.78, 1.3] },
      {
        name: 'open',
        yaw: 0,
        swing: 0.3,
        size: 0.9,
        down: 10,
        paints: SPRITE_KEYS.padlock2('open'),
      },
    ],
  },
  {
    ...CHEST,
    id: 'chest',
    cells: turns(TURNS.chest, CHEST_YAW, (i) => ({
      face: 'sad',
      ...(i === MIDDLE && { paints: chestKey(1) }),
    })),
  },
  {
    ...CHEST,
    id: 'chest_open',
    cells: [
      { name: 'ajar', yaw: CHEST_YAW, swing: LID.ajar, face: 'sad', paints: chestKey(2) },
      ...Array.from({ length: LID.steps }, (_, i) => ({
        name: `lid${i}`,
        yaw: CHEST_YAW,
        swing: LID.ajar + ((LID.open - LID.ajar) * (i + 1)) / (LID.steps + 1),
        face: 'sad' as const,
      })),
      { name: 'open', yaw: CHEST_YAW, swing: LID.open, face: 'sad', paints: chestKey(3) },
      { name: 'full', yaw: CHEST_YAW, swing: LID.open, face: 'ok', paints: chestKey(4) },
      { name: 'most', yaw: CHEST_YAW, swing: LID.open, face: 'wind', paints: chestKey(5) },
    ],
  },
];

export const PRINT = {
  /** Logical px of a sheet's px, so that the printed depth fits the press's own box. */
  scale: 100,
  /** The Ink round a prop, px of the canvas. */
  inkPx: 3.4,
  rowsAFrame: 40,
  /** Frames between two sheets. */
  every: 6,
} as const;
