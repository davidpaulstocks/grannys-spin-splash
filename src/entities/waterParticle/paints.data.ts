/** Water paints: ids and colours only (how a paint is drawn is decided where the jet is drawn). */

export interface PaintDef {
  readonly id: string;
  readonly name: string;
  /** One colour for a plain paint, several (cycled along the jet) for a rainbow. */
  readonly colours: readonly number[];
}

/** The paint every player owns: the blaster's own colours. */
export const DEFAULT_PAINT = 'own';

export const PAINTS: readonly PaintDef[] = [
  { id: DEFAULT_PAINT, name: 'Blaster colours', colours: [] },
  {
    id: 'rainbow',
    name: 'Rainbow Water',
    colours: [0xff4d4d, 0xff8a3d, 0xffc93c, 0x7fd9a8, 0x4db3e5, 0x9b6bff],
  },
  { id: 'gold', name: 'Gold Water', colours: [0xffc93c] },
];
