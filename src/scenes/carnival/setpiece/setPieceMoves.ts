/** The set-piece creatures' own ways of moving: ids only, so the target table and the motion maths can both read them. */

export const SET_PIECE_MOVES = [
  'zoom',
  'loom',
  'swing',
  'hop',
  'sidestep',
  'drop',
  'dart',
  'boomerang',
  'figure8',
  'parade',
] as const;
export type SetPieceMove = (typeof SET_PIECE_MOVES)[number];

/** True for a behaviour id that is one of the set pieces' moves. */
export const isSetPieceMove = (b: string): b is SetPieceMove =>
  (SET_PIECE_MOVES as readonly string[]).includes(b);
