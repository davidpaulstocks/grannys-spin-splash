import { describe, expect, it } from 'vitest';

import { decideBuy } from '../../src/systems/buyDecision';

const base = { owned: false, isNext: true, locked: false, vault: 100, price: 50 };

describe('decideBuy', () => {
  it('buys the next rung when affordable and unlocked', () => {
    expect(decideBuy(base)).toBe('buy');
  });
  it('waits (no pour) when affordable but locked', () => {
    expect(decideBuy({ ...base, locked: true })).toBe('waits');
  });
  it('waits (no pour) when affordable but not the next rung', () => {
    expect(decideBuy({ ...base, isNext: false })).toBe('waits');
  });
  it('is short when coins are lacking, even if locked', () => {
    expect(decideBuy({ ...base, vault: 10, locked: true })).toBe('short');
  });
  it('does nothing for an owned blaster', () => {
    expect(decideBuy({ ...base, owned: true })).toBe('owned');
  });
});
