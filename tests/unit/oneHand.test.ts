/** Two painted hands never act out two lessons at once (docs: one pointing hand at a time). */
import { describe, expect, it, vi } from 'vitest';

vi.mock('phaser', () => ({ default: {} }));

import { SPRITE_KEYS } from '../../src/assets/keys';
import { otherHandUp } from '../../src/scenes/carnival/soloHand';

const hand = (visible = true, alpha = 1, key: string = SPRITE_KEYS.hintHand) => ({ visible, alpha, texture: { key } });
const up = (list: object[], own: object | null = null) => otherHandUp({ children: { list } } as never, own as never);

describe('another hint hand on screen', () => {
  it('is seen when it is drawn, and never the caller’s own', () => {
    const own = hand();
    expect(up([own, { visible: true }, hand(true, 1, 'other')], own)).toBe(false);
    expect(up([own, hand()], own)).toBe(true);
    expect(up([hand()])).toBe(true);
  });

  it('is not there while it is hidden or has not begun to fade in', () => {
    expect(up([hand(false), hand(true, 0)])).toBe(false);
  });
});
