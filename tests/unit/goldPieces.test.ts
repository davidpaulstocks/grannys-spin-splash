import { describe, expect, it } from 'vitest';

import { pieceKind } from '../../src/scenes/carnival/purse/goldPieces';
import { GOLD_PIECES } from '../../src/scenes/carnival/purse/purse.data';
import { COINS_PER_POP_MAX, GOLD_PER_COIN } from '../../src/scenes/carnival/carnival.data';
import { LADDER, priceOf } from '../../src/scenes/carnival/shop/launcherEconomy';

describe('gold in three sizes', () => {
  it('draws a piece by its worth against the next price: coin, bar, bag', () => {
    expect(GOLD_PIECES.barFrom).toBe(0.03);
    expect(GOLD_PIECES.bagFrom).toBe(0.15);
    expect(pieceKind(29, 1000)).toBe('coin');
    expect(pieceKind(30, 1000)).toBe('bar');
    expect(pieceKind(149, 1000)).toBe('bar');
    expect(pieceKind(150, 1000)).toBe('bag');
    expect(pieceKind(5_000_000, 2_000_000)).toBe('bag');
  });

  it('keeps meaning as prices grow: the same share is the same piece', () => {
    expect(pieceKind(20, 1000)).toBe(pieceKind(20_000_000, 1_000_000_000));
    expect(pieceKind(100, 1000)).toBe(pieceKind(100_000_000, 1_000_000_000));
  });

  it('is a coin with no price or no worth', () => {
    expect(pieceKind(500, 0)).toBe('coin');
    expect(pieceKind(0, 1000)).toBe('coin');
    expect(pieceKind(Number.NaN, 1000)).toBe('coin');
  });

  it('leaves an ordinary hit as coins at the first launchers (one coin per few dozen gold)', () => {
    const first = priceOf(LADDER[1] ?? '', false);
    expect(pieceKind(GOLD_PER_COIN, first)).toBe('coin');
    expect(COINS_PER_POP_MAX).toBeGreaterThan(1);
  });
});
