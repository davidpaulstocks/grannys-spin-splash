/**
 * The painted sticker pictures: a hand-picked dozen from the owner's own Tiko sticker set (another
 * project of his, 2026-12-24; he confirmed they may ship), recoloured to the game's one palette (navy
 * outline, warm gold, cream, Granny Pink, Heat Orange for flame) by `tools/cut-stickers2.py` and kept
 * at 256 px in `public/sprites/ui/stickers2/`. They are fetched with the stickers (the Carnival's late
 * chunk), never at start-up; until one arrives its sticker wears the drawn `fallback`.
 */

import type { StickerArt } from './stickers.data';

export type PaintedArt =
  | 'tick'
  | 'tick2'
  | 'bolt'
  | 'fire'
  | 'rocket'
  | 'comet'
  | 'arrow'
  | 'medal2'
  | 'fivestars'
  | 'megaphone'
  | 'shield'
  | 'coinstack';

export interface Painted {
  /** The file in `public/sprites/ui/stickers2/` (no extension). */
  readonly file: string;
  /** The drawn picture shown until it has loaded (or if it never does). */
  readonly fallback: StickerArt;
}

export const PAINTED: Readonly<Record<PaintedArt, Painted>> = {
  tick: { file: 'tick', fallback: 'stone' },
  tick2: { file: 'tick2', fallback: 'stone' },
  bolt: { file: 'lightning', fallback: 'chain' },
  fire: { file: 'fire', fallback: 'splash' },
  rocket: { file: 'rocket', fallback: 'trophy' },
  comet: { file: 'shootingstar', fallback: 'star' },
  arrow: { file: 'arrow', fallback: 'flag' },
  medal2: { file: 'medal', fallback: 'medal' },
  fivestars: { file: 'fivestars', fallback: 'star' },
  megaphone: { file: 'megaphone', fallback: 'shout' },
  shield: { file: 'shield', fallback: 'heart' },
  coinstack: { file: 'coins', fallback: 'coins' },
};

/** The texture key of a painted sticker picture. */
export const paintedKey = (art: PaintedArt): string => `sticker2-${PAINTED[art].file}`;

/** Its path, from the page. */
export const paintedPath = (art: PaintedArt): string =>
  `sprites/ui/stickers2/${PAINTED[art].file}.webp`;

/** The tick-in-a-star sticker's texture key, shared with the ticks in play and the Line-Up (`progress/tickSticker.ts`). */
export { TICK_STICKER_KEY } from '../tickSticker';

/** Whether `art` is a painted picture. */
export function isPainted(art: string): art is PaintedArt {
  return art in PAINTED;
}
