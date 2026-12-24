/**
 * The map card's seam for what late-loaded code adds to it (`progress/card/`: Granny's flag on the place
 * just freed, its stars, the band riding the bus, the next villain's hoard). With nothing set the card
 * is as it was. The decor lives in the card's own container, so it moves, scales and is flown into
 * with the card; it never adds a beat or a cue (`tests/unit/winMoment.test.ts`).
 */

import type Phaser from 'phaser';

import type { JourneyCard } from './JourneyCard';
import type { WinFrame } from './winRules';

/** What the decor needs to know about the win. */
export interface CardContext {
  readonly placeId: string;
  /** The journey index of the place just freed. */
  readonly index: number;
  /** Its stars (one to three, already saved). */
  readonly stars: number;
  /** The journey indices in the album, the place just freed among them. */
  readonly freed: ReadonlySet<number>;
}

export interface CardDecor {
  /** Per frame while the card is on screen: the moment's frame and its time, ms. */
  update(f: WinFrame, tMs: number): void;
  destroy(): void;
}

export const cardSeam: {
  build: ((scene: Phaser.Scene, card: JourneyCard, ctx: CardContext) => CardDecor | null) | null;
} = { build: null };
