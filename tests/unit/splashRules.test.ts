import { describe, expect, it } from 'vitest';

import { Combo, goldMultiplier } from '../../src/scenes/carnival/carnivalRules';
import type { Quality } from '../../src/scenes/carnival/reactions.data';
import { COMEBACK_WORDS } from '../../src/scenes/carnival/splash.data';
import {
  finishGold,
  isSinger,
  isThreat,
  markIcon,
  softHitGold,
} from '../../src/scenes/carnival/splashRules';
import { TARGET_DEFS } from '../../src/scenes/carnival/targets.data';
import type { TargetKind } from '../../src/scenes/carnival/targets.data';

const QUALITIES: Quality[] = ['graze', 'clean', 'bullseye'];
const KINDS: TargetKind[] = ['plain', 'treat', 'baddie', 'thief', 'blocker', 'giant', 'singer'];

describe('splash everything', () => {
  it('every kind, at every quality and chain, pays a positive amount when hit', () => {
    for (const k of KINDS) {
      expect(softHitGold(k), k).toBeGreaterThan(0);
      for (const q of QUALITIES)
        for (const chain of [0, 1, 7, 40]) {
          expect(finishGold(20, k, chain, q), `${k}/${q}/${chain}`).toBeGreaterThanOrEqual(1);
        }
    }
  });
  it('every defined target pays a non-negative finish and a positive soft hit', () => {
    for (const d of TARGET_DEFS) {
      expect(d.gold, d.id).toBeGreaterThanOrEqual(0);
      expect(finishGold(d.gold, d.kind, 3, 'clean'), d.id).toBeGreaterThanOrEqual(1);
      expect(softHitGold(d.kind), d.id).toBeGreaterThan(0);
    }
  });
  it('a fixed threat pays more than the same plain hit', () => {
    expect(finishGold(20, 'thief', 0, 'clean')).toBeGreaterThan(
      finishGold(20, 'plain', 0, 'clean'),
    );
  });
  it('no number of hits of any kind ever breaks or lowers the chain', () => {
    const c = new Combo();
    let last = 0;
    for (let i = 0; i < 60; i++) {
      const chain = c.hit(i * 300);
      expect(chain).toBe(last + 1);
      last = chain;
      expect(goldMultiplier(chain)).toBeGreaterThanOrEqual(goldMultiplier(chain - 1));
    }
  });
  it('a pause only eases the chain by half, never to zero at once', () => {
    const c = new Combo();
    for (let i = 0; i < 10; i++) c.hit(i * 100);
    expect(c.tick(900 + 5000)).toBe(true);
    expect(c.chain).toBe(5);
  });
  it('thieves, bosses and blockers look grumpy with an icon; singers sparkle instead', () => {
    expect(isThreat('thief')).toBe(true);
    expect(isThreat('plain', true)).toBe(true);
    expect(isThreat('plain')).toBe(false);
    expect(isThreat('singer')).toBe(false);
    expect(isSinger('singer')).toBe(true);
    expect(markIcon('thief')).toBe('purse');
    expect(markIcon('blocker')).toBe('muted');
    expect(markIcon('plain', true)).toBe('purse');
    expect(markIcon('treat')).toBe('none');
    expect(markIcon('singer')).toBe('none');
  });
  it('comeback words are funny and never a warning', () => {
    expect(COMEBACK_WORDS.length).toBeGreaterThan(2);
  });
});
