/** Water paints: ids, colours and sparkle (how a paint is drawn is decided in `paintLook.ts`). */

export interface PaintDef {
  readonly id: string;
  readonly name: string;
  /** One colour for a plain paint, several (blended along the jet and over time) for a rainbow. Empty keeps the blaster's own. */
  readonly colours: readonly number[];
  /** How often a star sparkle glints on the jet, 0 (never) to 1 (every point). */
  readonly sparkle: number;
  /** Milliseconds for the colours to go once round. */
  readonly cycleMs: number;
}

/** The paint every player owns: the blaster's own colours. */
export const DEFAULT_PAINT = 'own';

/** The colour of a sparkle's star. */
export const SPARKLE_COLOUR = 0xffffff;

export const PAINTS: readonly PaintDef[] = [
  { id: DEFAULT_PAINT, name: 'Blaster colours', colours: [], sparkle: 0, cycleMs: 2400 },
  {
    id: 'rainbow',
    name: 'Rainbow Water',
    colours: [0xff4d4d, 0xff8a3d, 0xffc93c, 0x7fd9a8, 0x4db3e5, 0x9b6bff],
    sparkle: 0,
    cycleMs: 2400,
  },
  { id: 'gold', name: 'Gold Water', colours: [0xffc93c], sparkle: 0.08, cycleMs: 2400 },
  {
    id: 'bubblegum',
    name: 'Bubblegum Water',
    colours: [0xff6ba8],
    sparkle: 0,
    cycleMs: 2400,
  },
  {
    id: 'galaxy',
    name: 'Galaxy Water',
    colours: [0x1b2a8c, 0x4b2fb3, 0x2a63d6],
    sparkle: 0.3,
    cycleMs: 3200,
  },
  {
    id: 'lava',
    name: 'Lava Water',
    colours: [0xff3b1f, 0xff8a3d, 0xffc93c],
    sparkle: 0.05,
    cycleMs: 1800,
  },
];
