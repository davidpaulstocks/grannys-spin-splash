/** The bits a padlock bursts into, cut from its print: each keeps its painted edge and wears the print's gold. */

import { PADLOCK_CANVAS, PADLOCK_PIECES } from '../../scenes/carnival/goal/padlockArt.data';
import { PADLOCK_ART } from '../../scenes/carnival/goal/padlockPictures';

/** Pieces 1 to 5 are bits of the padlock as it is; the rivet is a close-up of its own. How far down the painted Open stands from the shut one, px. */
const DOWN = [0, 14, 0, 0, 0] as const;

/** Piece `i` of the padlock's print `shut` laid inside the painted piece; null for one that stays painted. */
export function pieceFrom(
  i: number,
  painted: CanvasImageSource & { readonly width: number; readonly height: number },
  shut: CanvasImageSource,
  from: number,
): HTMLCanvasElement | null {
  const at = PADLOCK_PIECES[i];
  const down = DOWN[i];
  if (!at || down === undefined) return null;
  const c = document.createElement('canvas');
  [c.width, c.height] = [painted.width, painted.height];
  const x = c.getContext('2d');
  if (!x) return null;
  x.drawImage(painted, 0, 0);
  x.globalCompositeOperation = 'source-atop';
  const { width: w, height: h } = PADLOCK_CANVAS;
  x.drawImage(shut, from, 0, w, h, c.width / 2 - at.x * w, c.height / 2 - at.y * h - down, w, h);
  return c;
}

export const PIECE_KEYS: readonly string[] = PADLOCK_ART.pieces.slice(0, DOWN.length);
